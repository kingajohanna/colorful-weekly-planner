import { usePlannerContext } from "@/contexts/PlannerContext";
import { useEffect, useRef } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Image, Printer, Type } from "lucide-react";
import {
  extractDominantColor,
  getContrastingTextColor,
} from "@/utils/backgroundColor";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  ImagePrinting,
  Sizes,
  Templates,
} from "../contexts/PlannerContext.types";

type PlannerSelectorsProps = {
  onPrintFullYearMonths?: () => void;
  onPrintFullYearWeeks?: () => void;
};

const PlannerSelectors: React.FC<PlannerSelectorsProps> = () => {
  const {
    backgroundColor,
    setBackgroundColor,
    fontColor,
    setFontColor,
    dayBoxFontColor,
    setDayBoxFontColor,
    dayBoxBorderColor,
    setDayBoxBorderColor,
    containerColor,
    setContainerColor,

    customFont,
    setCustomFont,
    setCustomFontName,

    showAllPages,
    setShowAllPages,

    setTemplate,
    setSize,
    setImagePrinting,
    getCurrentImage,
    size,
    imagePrinting,
    template,
  } = usePlannerContext();

  const fontInputRef = useRef<HTMLInputElement>(null);

  // Automatically adjust day box text color when container color changes
  useEffect(() => {
    const dayBoxTextColor = getContrastingTextColor(containerColor);
    setDayBoxFontColor(dayBoxTextColor);
  }, [containerColor, setDayBoxFontColor]);

  const handleFontUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if it's a font file
      const validFontExtensions = [".woff", ".woff2", ".ttf", ".otf", ".eot"];
      const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();

      if (!validFontExtensions.includes(fileExtension)) {
        alert("Please upload a valid font file (.woff, .woff2, .ttf, .otf)");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const fontDataUrl = reader.result as string;
        setCustomFont(fontDataUrl);
        // Extract font name from filename (remove extension)
        const fontName = file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[-_]/g, " ");
        setCustomFontName(fontName);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFont = () => {
    setCustomFont(null);
    setCustomFontName("Custom Font");
  };

  // Handle toggle change for image-based color
  const handleImageBasedColorToggle = async () => {
    // If enabling and there's an image, extract color
    if (getCurrentImage()) {
      try {
        const dominantColor = await extractDominantColor(getCurrentImage());
        setBackgroundColor(dominantColor);
        // Automatically adjust title text color based on background brightness
        const titleTextColor = getContrastingTextColor(dominantColor);
        setFontColor(titleTextColor);
        // Automatically adjust day box text color based on container color brightness
        const dayBoxTextColor = getContrastingTextColor(containerColor);
        setDayBoxFontColor(dayBoxTextColor);
      } catch (error) {
        console.error("Failed to extract color from image:", error);
      }
    }
  };

  const resetColors = () => {
    setBackgroundColor("#FFFFFF");
    setFontColor("#1E3A5F");
    setDayBoxFontColor("#1E3A5F");
    setDayBoxBorderColor("#E5E7EB");
    setContainerColor("#FFFFFF");
  };

  const handlePrint = () => {
    window.print();
  };

  const renderDropdownColorPicker = (
    title: string,
    color: string,
    setColor: (color: string) => void,
    disabled?: boolean
  ) => {
    return (
      <DropdownMenuItem
        className="p-0"
        disabled={disabled}
        onSelect={(event) => event.preventDefault()}
      >
        <label className="flex items-center gap-2 px-2 py-1.5 cursor-pointer w-full">
          <input
            type="color"
            className="h-6 w-6 border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            disabled={disabled}
          />
          <span className="text-sm select-none">{title}</span>
        </label>
      </DropdownMenuItem>
    );
  };

  return (
    <div className="flex items-center gap-4 print:hidden flex-wrap flex-col planner-selectors">
      <div className="flex items-center gap-6 p-4 w-[70%]">
        <Select
          onValueChange={(value) => setTemplate(value as Templates)}
          value={template}
        >
          <SelectTrigger data-testid="template-select-trigger">
            <SelectValue placeholder="Select a template…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              value={Templates.Monthly}
              data-testid="template-option-monthly"
            >
              Monthly
            </SelectItem>
            <SelectItem
              value={Templates.WeeklyHorizontal}
              data-testid="template-option-weekly-horizontal"
            >
              Weekly horizontal
            </SelectItem>
            <SelectItem
              value={Templates.WeeklyVertical}
              data-testid="template-option-weekly-vertical"
            >
              Weekly vertical
            </SelectItem>
            <SelectItem
              value={Templates.WeeklyVertical2Pages}
              data-testid="template-option-weekly-vertical-2-pages"
            >
              Weekly vertical 2 pages
            </SelectItem>
          </SelectContent>
        </Select>

        <Select onValueChange={(value) => setSize(value as Sizes)} value={size}>
          <SelectTrigger data-testid="size-select-trigger">
            <SelectValue placeholder="Select a size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={Sizes.A4} data-testid="size-option-a4">
              A4
            </SelectItem>
            <SelectItem value={Sizes.A3} data-testid="size-option-a3">
              A3
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          onValueChange={(value) => setImagePrinting(value as ImagePrinting)}
          value={imagePrinting}
        >
          <SelectTrigger data-testid="image-printing-select-trigger">
            <SelectValue placeholder="Select a image printing" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              value={ImagePrinting.PrintWithImages}
              data-testid="image-printing-option-print-with-images"
            >
              Print with images
            </SelectItem>
            <SelectItem
              value={ImagePrinting.PlaceholderFor10x15}
              data-testid="image-printing-option-placeholder-10x15"
            >
              Placeholder for 10x15
            </SelectItem>
            <SelectItem
              value={ImagePrinting.PlaceholderFor11x17}
              data-testid="image-printing-option-placeholder-11x17"
            >
              Placeholder for 11x17
            </SelectItem>
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              Colors
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent style={{ width: "300px" }}>
            {renderDropdownColorPicker("Font Color", fontColor, setFontColor)}
            {renderDropdownColorPicker(
              "Day Box Font Color",
              dayBoxFontColor,
              setDayBoxFontColor
            )}
            {renderDropdownColorPicker(
              "Day Box Border Color",
              dayBoxBorderColor || "#E5E7EB",
              setDayBoxBorderColor || (() => {}),
              false
            )}
            <DropdownMenuItem onClick={() => resetColors()}>
              Reset colors
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>
              Background Colors - be careful with background colors, because
              print may not be as expected
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleImageBasedColorToggle()}>
              Use image based color
            </DropdownMenuItem>
            {renderDropdownColorPicker(
              "Day Box Background Color",
              containerColor,
              setContainerColor
            )}
            {renderDropdownColorPicker(
              "Background Color",
              backgroundColor,
              setBackgroundColor
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center align-end w-full">
          <Switch
            className="print:hidden"
            style={{ color: fontColor }}
            checked={showAllPages || false}
            onCheckedChange={(checked) => setShowAllPages?.(checked)}
          />
          <span
            className="ml-2 text-lg font-semibold print:hidden"
            style={{ color: fontColor }}
          >
            Show all {template === Templates.Monthly ? "months" : "weeks"}
          </span>
        </div>
      </div>

      <div className="flex items-center pl-4 gap-2">
        <input
          type="file"
          ref={fontInputRef}
          className="hidden"
          accept=".woff,.woff2,.ttf,.otf"
          onChange={handleFontUpload}
        />
        {customFont ? (
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleRemoveFont}
          >
            <Type className="h-4 w-4" />
            Remove Font
          </Button>
        ) : (
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => fontInputRef.current?.click()}
          >
            <Type className="h-4 w-4" />
            Upload Font
          </Button>
        )}

        <Button
          variant="outline"
          className="gap-2"
          onClick={handlePrint}
          data-testid="print-preview-button"
        >
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </div>
    </div>
  );
};

export default PlannerSelectors;
