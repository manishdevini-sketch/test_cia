export async function blobToString(blob: Blob) {
  const fileReader = new FileReader();
  return new Promise((resolve, reject) => {
    fileReader.onloadend = (ev) => {
      resolve(ev?.target?.result);
    };
    fileReader.onerror = reject;
    fileReader.readAsText(blob);
  });
}
