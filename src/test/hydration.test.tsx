import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routeTree } from "@/routeTree.gen";

async function assertCleanHydration(url: string) {
  const serverQc = new QueryClient();
  const serverRouter = createRouter({
    routeTree,
    context: { queryClient: serverQc },
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await serverRouter.load();

  // Simulate server rendering on an earlier calendar date (e.g. UTC vs IST midnight)
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-12T23:55:00.000Z"));
  const ssrHtml = renderToString(
    <QueryClientProvider client={serverQc}>
      <RouterProvider router={serverRouter} />
    </QueryClientProvider>,
  );

  // Client hydrates in a different local calendar day & with saved localStorage state
  vi.setSystemTime(new Date("2026-12-13T00:05:00.000Z"));
  window.localStorage.setItem("gavranfarm:lang", "en");
  window.localStorage.setItem(
    "gavranfarm:data:v1",
    JSON.stringify({
      version: 1,
      settings: { farmName: "सह्याद्री फार्म", village: "पाटण", phone: "9876543210", upiId: "" },
      batches: [
        {
          id: "b1",
          name: "सोनाली बॅच 1",
          breed: "सोनाली",
          kind: "layer",
          startDate: "2026-11-01",
          ageAtStartDays: 1,
          birdCount: 120,
          notes: "",
        },
      ],
    }),
  );

  const container = document.createElement("div");
  container.innerHTML = ssrHtml;
  document.body.appendChild(container);

  const recoverableErrors: unknown[] = [];
  const consoleErrors: unknown[] = [];
  const errSpy = vi.spyOn(console, "error").mockImplementation((...args) => {
    consoleErrors.push(args);
  });

  const clientQc = new QueryClient();
  const clientRouter = createRouter({
    routeTree,
    context: { queryClient: clientQc },
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await clientRouter.load();

  let root: ReturnType<typeof hydrateRoot> | null = null;
  await act(async () => {
    root = hydrateRoot(
      container,
      <QueryClientProvider client={clientQc}>
        <RouterProvider router={clientRouter} />
      </QueryClientProvider>,
      {
        onRecoverableError: (err) => {
          recoverableErrors.push(err);
        },
      },
    );
  });

  await act(async () => {
    root?.unmount();
  });
  container.remove();
  errSpy.mockRestore();
  vi.useRealTimers();

  const hydrationMsgs = [
    ...recoverableErrors.map((e) => (e instanceof Error ? e.message : String(e))),
    ...consoleErrors.map((args) => args.map(String).join(" ")),
  ].filter((msg) => /hydrat|mismatch|didn't match/i.test(msg));

  expect(hydrationMsgs).toEqual([]);
}

afterEach(() => {
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("SSR to client hydration", () => {
  it.each(["/", "/transfer", "/pos", "/lab", "/reports", "/accounts", "/monthly", "/plans", "/more", "/demo"])(
    "hydrates %s without server/client HTML mismatch",
    async (path) => {
      await assertCleanHydration(path);
    },
  );
});
