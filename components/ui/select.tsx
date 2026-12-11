"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
  ariaLabel?: string;
}

export function Select({
  options,
  value,
  defaultValue = "",
  onValueChange,
  name,
  id,
  placeholder = "اختر…",
  disabled = false,
  className,
  buttonClassName,
  ariaLabel,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const currentValue = value !== undefined ? value : internalValue;
  const selectedOption = options.find((option) => option.value === currentValue);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === currentValue));

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, []);

  function focusOption(index: number) {
    window.requestAnimationFrame(() => {
      const optionElements = rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-select-option]");
      optionElements?.[index]?.focus();
    });
  }

  function openAndFocus(direction: "first" | "last" | "selected") {
    setIsOpen(true);
    const index = direction === "first" ? 0 : direction === "last" ? options.length - 1 : selectedIndex;
    focusOption(index);
  }

  function chooseOption(nextValue: string) {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function handleButtonKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openAndFocus("selected");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openAndFocus("last");
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  function handleOptionKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOption((index + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOption((index - 1 + options.length) % options.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusOption(options.length - 1);
    } else if (event.key === "Escape" || event.key === "Tab") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {name && currentValue ? <input type="hidden" name={name} value={currentValue} /> : null}
      <button
        ref={buttonRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleButtonKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-full border border-sage-200 bg-cream-50 px-4 py-2.5 text-right text-charcoal-900 transition hover:border-sage-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
          buttonClassName,
        )}
      >
        <span className="min-w-0 flex-1 truncate">{selectedOption?.label ?? placeholder}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-sage-700 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
      </button>

      {isOpen ? (
        <div className="absolute inset-x-0 top-[calc(100%+0.45rem)] z-50 overflow-hidden rounded-3xl border border-sage-200 bg-white/95 shadow-soft backdrop-blur-md">
          <ul role="listbox" aria-labelledby={id} className="max-h-72 overflow-y-auto p-1.5">
            {options.map((option, index) => {
              const isSelected = option.value === currentValue;
              return (
                <li key={option.value || option.label} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-select-option
                    onClick={() => chooseOption(option.value)}
                    onKeyDown={(event) => handleOptionKeyDown(event, index)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-right text-sm transition focus-visible:outline-2 focus-visible:outline-offset-0",
                      isSelected ? "bg-sage-100 font-bold text-sage-700" : "text-charcoal-700 hover:bg-cream-100 focus:bg-cream-100",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{option.label}</span>
                      {option.description ? <span className="mt-0.5 block truncate text-xs font-normal text-charcoal-600">{option.description}</span> : null}
                    </span>
                    {isSelected ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
