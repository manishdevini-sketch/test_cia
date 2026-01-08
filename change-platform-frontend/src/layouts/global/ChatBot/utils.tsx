export function handleVisitCounter() {
  if ('localStorage' in window && window.localStorage !== null) {
    if ('visitCounter' in localStorage && localStorage.visitCounter !== null) {
      localStorage.visitCounter = Number(localStorage.visitCounter) + 1;
    } else {
      localStorage.visitCounter = 1;
    }
    return localStorage.visitCounter;
  }
  return null; // Add a return statement at the end of the function
}
