import { usePlannerContext } from "@/contexts/PlannerContext";
import {
  ImagePrinting,
  Sizes,
  Templates,
} from "@/contexts/PlannerContext.types";
import { getCroppedImg } from "@/utils/image";
import { useEffect, useRef, useState } from "react";
import Cropper, { Area, Point } from "react-easy-crop";
import { Button } from "./ui/button";
import { Image } from "lucide-react";

type Props = {
  aspect?: number;
  index?: number;
};

export const ImageCropping: React.FC<Props> = ({ aspect = 16 / 9, index }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    backgroundColor,
    imagePrinting,
    setImage,
    setCroppedImage,
    getCurrentImage,
    getCurrentCroppedImage,
    template,
    size,
  } = usePlannerContext();

  const [cropToggle, setCropToggle] = useState(false);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const currentImage = getCurrentImage(index);
  const currentCroppedImage = getCurrentCroppedImage(index);

  const onCrop = async () => {
    try {
      if (!currentImage) return;
      const croppedImage = await getCroppedImg(currentImage, croppedAreaPixels);
      setCroppedImage(croppedImage, index);
      setCropToggle(false);
    } catch (e) {
      console.error(e);
    }
  };

  const coloredBackground = backgroundColor !== "#FFFFFF";
  const isA3WeeklyVertical2Pages =
    size === Sizes.A3 && template === Templates.WeeklyVertical2Pages;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const imageSrc = reader.result as string;
        setImage?.(imageSrc, index);
        setCroppedImage?.(null);
      };
      reader.readAsDataURL(file);
    }
  };

  if (imagePrinting !== ImagePrinting.PrintWithImages) {
    let width = "";
    let height = "";
    if (template === Templates.WeeklyVertical2Pages) {
      if (imagePrinting === ImagePrinting.PlaceholderFor10x15) {
        width = "10cm";
        height = "15cm";
      } else if (imagePrinting === ImagePrinting.PlaceholderFor11x17) {
        width = "17cm";
        height = "11cm";
      }
    } else {
      if (imagePrinting === ImagePrinting.PlaceholderFor10x15) {
        width = "15cm";
        height = "10cm";
      } else if (imagePrinting === ImagePrinting.PlaceholderFor11x17) {
        width = "17cm";
        height = "11cm";
      }
    }

    const addPageBreak = template === Templates.WeeklyVertical2Pages;

    return (
      <div
        className={`mr-4 ml-4 ${coloredBackground ? "pt-8" : ""}`}
        style={
          addPageBreak
            ? { pageBreakAfter: "always", breakAfter: "page" }
            : undefined
        }
      >
        <div className="w-full flex items-center justify-center">
          <div
            className="border-2 border-dashed border-gray-400 flex items-center justify-center text-xs text-gray-600 bg-white print:border-none"
            style={{
              width: width,
              height: height,
            }}
          >
            <span className="print:hidden">
              {height} x {width} image placeholder - glue your printed image
              here
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentImage) {
    return (
      <div className="m-6 flex items-center justify-center print:hidden">
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleImageUpload}
          data-testid="add-header-image-input"
        />

        <Button
          variant="outline"
          className="gap-2"
          onClick={() => fileInputRef.current?.click()}
          data-testid="add-header-image-button"
        >
          <Image className="h-4 w-4" />
          Add Header Image
        </Button>
      </div>
    );
  }

  return (
    <>
      {currentImage && (
        <div
          className={`mr-4 ml-4 ${coloredBackground ? "pt-8" : ""}`}
          data-testid="header-image-container"
        >
          {cropToggle ? (
            <div style={{ position: "relative", height: "500px" }}>
              <Cropper
                image={currentImage}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onZoomChange={setZoom}
                onCropChange={setCrop}
                onCropComplete={(_, croppedArea) => {
                  setCroppedAreaPixels(croppedArea);
                }}
              />
            </div>
          ) : (
            <div
              style={{
                position: "relative",
                width: "100%",
                // Keep 2/3 crop aspect, but clamp the rendered height on A3 weekly 2-page
                // so the image doesn't grow taller than the page.
                paddingTop: `${
                  isA3WeeklyVertical2Pages ? 148 : (1 / aspect) * 100
                }%`,
              }}
              className="relative rounded-lg overflow-hidden"
              onClick={() => setCropToggle(true)}
            >
              <img
                src={currentCroppedImage ?? currentImage}
                alt="Monthly calendar header"
                className="absolute top-0 left-0 w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      )}
      <div className="flex flex-col items-center justify-center mt-4">
        {cropToggle && (
          <button
            onClick={onCrop}
            className="bg-blue-500 text-white px-4 py-2 rounded max-w-xs "
          >
            Crop
          </button>
        )}
      </div>
    </>
  );
};
