import { usePlannerContext } from "@/contexts/PlannerContext";
import { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Image, Printer, Type } from "lucide-react";
import {
  extractDominantColor,
  getContrastingTextColor,
} from "@/utils/backgroundColor";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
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
import { Calendar } from "./ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { format } from "date-fns";
import { getHungarianHolidays } from "@/utils/bankholidays";

type PlannerSelectorsProps = {
  onPrintFullYearMonths?: () => void;
  onPrintFullYearWeeks?: () => void;
};

const PlannerSelectors: React.FC<PlannerSelectorsProps> = () => {
  const {
    currentYear,
    setYear,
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
    holidays,
    setHolidays,
    holidayColor,
    setHolidayColor,
    extraWorkDayColor,
    setExtraWorkDayColor,
  } = usePlannerContext();

  const [selectedHolidayDate, setSelectedHolidayDate] = useState<
    Date | undefined
  >();
  const [holidayEmoji, setHolidayEmoji] = useState<string>("🎉");
  const [isExtraWorkDay, setIsExtraWorkDay] = useState<boolean>(false);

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

  const handleAddHoliday = () => {
    if (!selectedHolidayDate || !setHolidays) return;

    const dateKey = format(selectedHolidayDate, "yyyy-MM-dd");
    const trimmedEmoji = holidayEmoji.trim();

    setHolidays((prev) => {
      const filtered = prev.filter((h) => h.date !== dateKey);
      return [
        ...filtered,
        {
          date: dateKey,
          emoji: trimmedEmoji || undefined,
          isExtraWorkDay: isExtraWorkDay || false,
        },
      ].sort((a, b) => a.date.localeCompare(b.date));
    });
  };

  const handleRemoveHoliday = (dateKey: string) => {
    if (!setHolidays) return;
    setHolidays((prev) => prev.filter((h) => h.date !== dateKey));
  };

  const handleUseHungarianHolidays = () => {
    setHolidays(getHungarianHolidays(currentYear));
  };

  // Rendered inside a Popover, not a DropdownMenu: DropdownMenu moves focus to
  // the hovered item, which blurs the color input and closes the native picker.
  const renderColorPicker = (
    title: string,
    color: string,
    setColor: (color: string) => void,
    disabled?: boolean,
  ) => {
    return (
      <label className="flex items-center gap-2 rounded-sm px-2 py-1.5 cursor-pointer w-full hover:bg-accent has-[:disabled]:opacity-50 has-[:disabled]:cursor-not-allowed">
        <input
          type="color"
          className="h-6 w-6 border-none cursor-pointer disabled:cursor-not-allowed"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          disabled={disabled}
        />
        <span className="text-sm select-none">{title}</span>
      </label>
    );
  };

  const colorMenuButtonClass =
    "w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-none";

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
            {/* <SelectItem
              value={Templates.WeeklyVertical2Pages}
              data-testid="template-option-weekly-vertical-2-pages"
            >
              Weekly vertical 2 pages
            </SelectItem> */}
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

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2">
              Colors
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[300px] p-1">
            {renderColorPicker("Font Color", fontColor, setFontColor)}
            {renderColorPicker(
              "Day Box Font Color",
              dayBoxFontColor,
              setDayBoxFontColor,
            )}
            {renderColorPicker(
              "Day Box Border Color",
              dayBoxBorderColor || "#E5E7EB",
              setDayBoxBorderColor || (() => {}),
              false,
            )}
            {renderColorPicker("Holiday Color", holidayColor, setHolidayColor)}
            {renderColorPicker(
              "Extra Work Day Color",
              extraWorkDayColor,
              setExtraWorkDayColor,
            )}
            <button
              type="button"
              className={colorMenuButtonClass}
              onClick={() => resetColors()}
            >
              Reset colors
            </button>
            <div className="-mx-1 my-1 h-px bg-muted" />
            <div className="px-2 py-1.5 text-sm font-semibold">
              Background Colors - be careful with background colors, because
              print may not be as expected
            </div>
            <button
              type="button"
              className={colorMenuButtonClass}
              onClick={() => handleImageBasedColorToggle()}
            >
              Use image based color
            </button>
            {renderColorPicker(
              "Day Box Background Color",
              containerColor,
              setContainerColor,
            )}
            {renderColorPicker(
              "Background Color",
              backgroundColor,
              setBackgroundColor,
            )}
          </PopoverContent>
        </Popover>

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

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              Bank holidays
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manage bank holidays</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2 flex items-center flex-col">
                <p className="text-sm text-muted-foreground">
                  Choose one or more dates to mark as holidays. Optional emoji
                  will be shown next to the day number.
                </p>
                <Calendar
                  mode="single"
                  selected={selectedHolidayDate}
                  onSelect={setSelectedHolidayDate}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Emoji for selected day (optional)
                </label>
                <Input
                  value={holidayEmoji}
                  onChange={(e) => setHolidayEmoji(e.target.value)}
                  placeholder="e.g. 🎉"
                  maxLength={8}
                />
              </div>

              <div className="space-x-2 flex items-center">
                <label className="text-sm font-medium">
                  Is this a extra work day?
                </label>
                <Switch
                  className="print:hidden"
                  checked={isExtraWorkDay || false}
                  onCheckedChange={(checked) => setIsExtraWorkDay(checked)}
                />
              </div>

              <div className="flex justify-between">
                <Button variant="default" onClick={handleUseHungarianHolidays}>
                  Use Hungarian holidays
                </Button>

                <Button
                  variant="default"
                  onClick={handleAddHoliday}
                  disabled={!selectedHolidayDate}
                >
                  Add / update holiday
                </Button>
              </div>

              {holidays && holidays.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">
                      Configured holidays
                    </h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setHolidays([])}
                    >
                      Remove all
                    </Button>
                  </div>

                  <ul className="max-h-40 overflow-auto space-y-1 text-sm">
                    {holidays.map((holiday) => (
                      <li
                        key={holiday.date}
                        className="flex items-center justify-between gap-2 border rounded px-2 py-1"
                      >
                        <div
                          onClick={() => {
                            setSelectedHolidayDate(new Date(holiday.date));
                            setHolidayEmoji(holiday.emoji || "");
                            setIsExtraWorkDay(holiday.isExtraWorkDay || false);
                          }}
                        >
                          {holiday.date}
                          {holiday.emoji ? ` – ${holiday.emoji}` : ""}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveHoliday(holiday.date)}
                        >
                          Remove
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex items-center gap-2 print:hidden">
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => setYear(currentYear - 1)}
        >
          <ArrowLeft className="h-4 w-4" />
          Previous year
        </Button>
        <span className="text-lg font-semibold">{currentYear}</span>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => setYear(currentYear + 1)}
        >
          <ArrowRight className="h-4 w-4" />
          Next year
        </Button>
      </div>
    </div>
  );
};

export default PlannerSelectors;
