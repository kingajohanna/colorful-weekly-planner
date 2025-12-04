import { usePlannerContext } from "@/contexts/PlannerContext";
import { getCroppedImg } from "@/utils/image";
import { useEffect, useState } from "react";
import Cropper, { Area, Point } from "react-easy-crop";

type Props = {
  aspect?: number;
  image?: string | null;
  croppedImageOverride?: string | null;
  onCropped?: (croppedUrl: string | null) => void;
};

export const ImageCropping: React.FC<Props> = ({
  aspect = 16 / 9,
  image,
  croppedImageOverride,
  onCropped,
}) => {
  const {
    headerImage,
    backgroundColor,
    croppedHeaderImage,
    setCroppedHeaderImage,
  } = usePlannerContext();

  const effectiveSourceImage = image ?? headerImage ?? null;

  const [cropToggle, setCropToggle] = useState(false);
  const [croppedImage, setCroppedImage] = useState<string | null>(
    croppedImageOverride ?? croppedHeaderImage ?? effectiveSourceImage
  );
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  useEffect(() => {
    setCroppedImage(
      croppedImageOverride ?? croppedHeaderImage ?? effectiveSourceImage
    );
  }, [croppedImageOverride, croppedHeaderImage, effectiveSourceImage]);

  const onCrop = async () => {
    try {
      if (!effectiveSourceImage) return;
      const croppedImage = await getCroppedImg(
        effectiveSourceImage,
        croppedAreaPixels
      );
      setCroppedImage(croppedImage);
      if (onCropped) {
        onCropped(croppedImage);
      } else {
        setCroppedHeaderImage?.(croppedImage);
      }
      setCropToggle(false);
    } catch (e) {
      console.error(e);
    }
  };

  const coloredBackground = backgroundColor !== "#FFFFFF";

  return (
    <>
      {effectiveSourceImage && (
        <div className={`mr-4 ml-4 ${coloredBackground ? "pt-8" : ""}`}>
          {cropToggle ? (
            <div style={{ position: "relative", height: "500px" }}>
              <Cropper
                image={effectiveSourceImage}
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
                paddingTop: `${(1 / aspect) * 100}%`,
              }}
              className="relative rounded-lg overflow-hidden"
              onClick={() => setCropToggle(true)}
            >
              <img
                src={croppedImage ?? effectiveSourceImage}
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
            className="bg-blue-500 text-white px-4 py-2 rounded max-w-xs ali"
          >
            Crop
          </button>
        )}
      </div>
    </>
  );
};
