import { usePlannerContext, PlannerProvider } from "@/contexts/PlannerContext";
import MonthHeader from "@/components/MonthHeader";
import WeeklyVerticalView from "@/components/WeeklyVerticalView";
import WeeklyHorizontalView from "@/components/WeeklyHorizontalView";
import MonthlyPlanner from "@/components/MonthlyPlanner";
import PlannerSelectors from "@/components/PlannerSelectors";
import { ImageCropping } from "@/components/ImageCropping";
import { useEffect, useState } from "react";
import { getImageAspectRatio } from "@/utils/image";
import {
  FullYearMonthlyPrintView,
  FullYearWeeklyPrintView,
} from "@/components/WholeCalendar";
import { Sizes, Templates } from "@/contexts/PlannerContext.types";

type PrintViewMode = "none" | "year-months" | "year-weeks";

const PlannerApp = () => {
  const {
    backgroundColor,
    customFont,
    customFontName,
    template,
    size,
    currentYear,
    showAllPages,
  } = usePlannerContext();
  const [printView, setPrintView] = useState<PrintViewMode>("none");

  // Add custom font @font-face rule
  useEffect(() => {
    if (customFont) {
      const styleId = "custom-font-style";
      let styleElement = document.getElementById(styleId) as HTMLStyleElement;

      if (!styleElement) {
        styleElement = document.createElement("style");
        styleElement.id = styleId;
        document.head.appendChild(styleElement);
      }

      styleElement.textContent = `
        @font-face {
          font-family: '${customFontName || "Custom Font"}';
          src: url('${customFont}') format('woff2'),
               url('${customFont}') format('woff'),
               url('${customFont}') format('truetype'),
               url('${customFont}') format('opentype');
        }
        .planner-font {
          font-family: '${
            customFontName || "Custom Font"
          }', sans-serif !important;
        }
      `;

      return () => {
        const element = document.getElementById(styleId);
        if (element) {
          document.head.removeChild(element);
        }
      };
    }
  }, [customFont, customFontName]);

  // Add print styles when component mounts
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @media print {
        @page {
          size: auto;
          margin: 5mm;
        }
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        body {
          background-color: white !important;
        }
        .max-w-6xl {
          max-width: 100% !important;
          margin: 0 !important;
        }
        .print\\:hidden {
          display: none !important;
        }
        .print\\:pb-6 {
          padding-bottom: 1.5rem !important;
        }
        .print\\:gap-1 {
          gap: 0.25rem !important;
        }
        .print\\:min-h-\\[100px\\] {
          min-height: 100px !important;
        }
        /* Hide MonthHeader in print */
        .month-header {
          display: none !important;
        }
        /* Hide PlannerSelectors in print */
        .planner-selectors {
          display: none !important;
        }
        /* Prevent page breaks in monthly planner */
        .monthly-planner-wrapper {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        /* Ensure each weekly planner page prints on a single page */
        .weekly-planner-page {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
          page-break-after: always !important;
          break-after: page !important;
        }
        .weekly-planner-page:last-child {
          page-break-after: auto !important;
          break-after: auto !important;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  useEffect(() => {
    if (printView !== "none") {
      // Defer printing until after the full view is rendered
      const timeoutId = window.setTimeout(() => {
        window.print();
        setPrintView("none");
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [printView]);

  return (
    <div
      data-testid="app-root"
      className={`min-h-screen`}
      style={
        backgroundColor !== "#FFFFFF"
          ? { backgroundColor, padding: "10px" }
          : {}
      }
    >
      <PlannerSelectors
        onPrintFullYearMonths={() => setPrintView("year-months")}
        onPrintFullYearWeeks={() => setPrintView("year-weeks")}
      />
      {showAllPages ? (
        template === Templates.Monthly ? (
          <FullYearMonthlyPrintView year={currentYear} />
        ) : (
          <FullYearWeeklyPrintView year={currentYear} />
        )
      ) : (
        <>
          <MonthHeader />
          <ImageCropping aspect={getImageAspectRatio(size, template)} />
          {template === Templates.Monthly && <MonthlyPlanner />}{" "}
          {(template === Templates.WeeklyVertical ||
            template === Templates.WeeklyVertical2Pages) && (
            <WeeklyVerticalView />
          )}
          {template === Templates.WeeklyHorizontal && <WeeklyHorizontalView />}
        </>
      )}
    </div>
  );
};

const Index = () => {
  return (
    <PlannerProvider>
      <PlannerApp />
    </PlannerProvider>
  );
};

export default Index;
