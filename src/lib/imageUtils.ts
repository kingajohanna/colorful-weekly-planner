export const getImageAspectRatio = (isA3: boolean, isTwoPage?: boolean) => {
  if (isA3) {
    return 4 / 3;
  } else if (isTwoPage) {
    return 2 / 3;
  } else {
    return 16 / 9;
  }
};
