/**
 * @jest-environment node
 */
import React from "react";
import { renderToString } from "react-dom/server";

describe("useAnimation on the server", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  // React < 19 logs a warning for every `useLayoutEffect` call on the server.
  // React 19 no longer warns, so this asserts the call itself.
  test("does not call useLayoutEffect", async () => {
    // useAnimation chooses the hook at import time, so install the spy first.
    const useLayoutEffect = jest.spyOn(React, "useLayoutEffect");

    const { DayPicker } = await import("./DayPicker.js");
    renderToString(<DayPicker />);

    expect(useLayoutEffect).not.toHaveBeenCalled();
  });
});
