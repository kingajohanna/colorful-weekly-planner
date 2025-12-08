import { Sizes, Templates } from "@/contexts/PlannerContext.types";
import { Area } from "react-easy-crop";

export const getImageAspectRatio = (size: Sizes, template?: Templates) => {
  if (size === Sizes.A3 || template === Templates.Monthly) {
    return 4 / 3;
  } else if (template === Templates.WeeklyVertical) {
    return 2 / 3;
  } else {
    return 4 / 3;
  }
};

export async function getCroppedImg(
  imageSrc: string,
  crop: Area
): Promise<string> {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => (image.onload = resolve));

  const canvas = document.createElement("canvas");
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext("2d");

  if (!ctx) throw new Error("No 2d context");

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error("Canvas is empty"));
      const fileUrl = URL.createObjectURL(blob);
      resolve(fileUrl); // or return the blob/file directly
    }, "image/jpeg");
  });
}
