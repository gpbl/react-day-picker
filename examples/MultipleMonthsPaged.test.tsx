import React from "react";

import { nextButton, previousButton } from "@/test/elements";
import { render, screen } from "@/test/render";
import { setTestTime } from "@/test/setTestTime";
import { user } from "@/test/user";
import { MultipleMonthsPaged } from "./MultipleMonthsPaged";

const today = new Date(2021, 10, 25);

setTestTime(today);
beforeEach(() => {
  render(<MultipleMonthsPaged />);
});

describe("when rendering November 2021", () => {
  test("should render 2 grids", () => {
    expect(screen.getAllByRole("grid")).toHaveLength(2);
  });
  test("the first grid should be November", () => {
    const grids = screen.getAllByRole("grid");
    expect(grids[0]).toHaveAccessibleName("November 2021");
  });
  test("the second grid should be December", () => {
    expect(screen.getAllByRole("grid")[1]).toHaveAccessibleName(
      "December 2021",
    );
  });
  test("keeps two months visible on the last page", async () => {
    await user.click(nextButton());
    expect(screen.getAllByRole("grid")[0]).toHaveAccessibleName("January 2022");
    await user.click(nextButton());

    const grids = screen.getAllByRole("grid");
    expect(grids).toHaveLength(2);
    expect(grids[0]).toHaveAccessibleName("February 2022");
    expect(grids[1]).toHaveAccessibleName("March 2022");
  });
  describe("when the previous month button is clicked", () => {
    beforeEach(async () => user.click(previousButton()));
    test("the first month should be September", () => {
      expect(screen.getAllByRole("grid")[0]).toHaveAccessibleName(
        "September 2021",
      );
    });
    test("the last month should be October", () => {
      expect(screen.getAllByRole("grid")[1]).toHaveAccessibleName(
        "October 2021",
      );
    });
  });
});
