export type FigureCounter = {
  next: () => number;
};

export function createFigureCounter(): FigureCounter {
  let count = 0;
  return {
    next: () => {
      count += 1;
      return count;
    },
  };
}