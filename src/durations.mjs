export const formatMinutes = (minutes) => {
  if (!Number.isSafeInteger(minutes) || minutes < 0) {
    throw new TypeError('minutes must be a non-negative safe integer');
  }

  const remainingMinutes = minutes % 60;
  const hours = (minutes - remainingMinutes) / 60;
  return `${hours}h ${remainingMinutes}m`;
};
