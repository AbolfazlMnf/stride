import aero from "../../../design-refrences/assets/707a4196e0e0aec9e61c34e0a2eeb1aadd6e6006.png";
import terrain from "../../../design-refrences/assets/5a471fb5e8df21cfef934d1ba16f420850429ce6.png";
import nightShift from "../../../design-refrences/assets/2c38cd1ac5a6ee05f4602e0d9f33853524c93f87.png";

export { default as lifestyle } from "../../../design-refrences/assets/fb922a10e5e8ccfb4d8e66fc0815c17e3fd5b574.png";
export { aero };

const catalogPhotos = new Map([["AERO 01", aero], ["TERRAIN 02", terrain], ["NIGHT SHIFT", nightShift]]);

export function productPhoto(name: string) {
  return catalogPhotos.get(name.trim().toUpperCase());
}
