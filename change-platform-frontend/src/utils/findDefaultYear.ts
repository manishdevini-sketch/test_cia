export const findDefaultYear = (currYear: number, yearsList: number[]) => {
  if (!yearsList?.length) {
    return undefined;
  }
  if (yearsList?.includes(currYear)) {
    return currYear;
  }

  const pastDates = yearsList
    .filter((year) => year < currYear)
    .map((year) => new Date(`${year}-12-31`));

  const futureDates = yearsList
    .filter((year) => year > currYear)
    .map((year) => new Date(`${year}-01-01`));

  const allDates = [...pastDates, ...futureDates];

  const currentDate = new Date();

  const nearestDate = allDates.reduce((prev, curr) => {
    const prevDiff = Math.abs(prev.getTime() - currentDate.getTime());
    const currDiff = Math.abs(curr.getTime() - currentDate.getTime());
    return currDiff < prevDiff ? curr : prev;
  });

  return nearestDate.getFullYear();
};
