import { jsx, jsxs } from 'react/jsx-runtime';
import * as React from 'react';
import React__default, { useState, useRef, useCallback, useEffect } from 'react';
import * as ReactDOM from 'react-dom/client';
import * as THREE from 'three';
import { ErrorBoundary } from 'react-error-boundary';
import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import * as SwitchPrimitives from '@radix-ui/react-switch';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as SliderPrimitive from '@radix-ui/react-slider';
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import 'material-icons/iconfont/material-icons.css';
import './style.css';
import './app.css';

// Качество под мощность устройства: слабые телефоны рендерят в меньшем разрешении
const PERF_DPR = (() => {
  try {
    const c = navigator.hardwareConcurrency || 4;
    const m = navigator.deviceMemory || 4;
    if (c <= 4 || m <= 2) return 1;
    if (c <= 6 || m <= 3) return 1.5;
    return 2;
  } catch (e) { return 1.5; }
})();
// Масштаб интерфейса под размер экрана (короткая сторона)
const computeUiAuto = () => {
  const s = Math.min(window.innerWidth, window.innerHeight);
  return Math.max(0.8, Math.min(1.5, s / 400));
};

true              &&(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
}());

const FORBIDDEN_COLOR_PATTERNS = [
  // Hardcoded or arbitrary palette background colors (e.g., bg-red-500, bg-blue-600, bg-[#...], bg-white, bg-black)
  /^(!?)(dark:|hover:|focus:|active:|data-\[.*?\]:)*bg-(red|blue|green|yellow|purple|pink|indigo|orange|amber|emerald|teal|cyan|sky|violet|fuchsia|rose|slate|gray|zinc|neutral|stone|black|white|\[.*\])/,
  // Hardcoded palette text colors (e.g., text-white, text-black, text-red-500, text-[#...])
  /^(!?)(dark:|hover:|focus:|active:|data-\[.*?\]:)*text-(red|blue|green|yellow|purple|pink|indigo|orange|amber|emerald|teal|cyan|sky|violet|fuchsia|rose|slate|gray|zinc|neutral|stone|black|white|\[(?:#|rgb|hsl|oklch|color|var\(--color).*?\])/,
  // Hardcoded border color overrides (e.g., border-red-500, border-[#...])
  /^(!?)(dark:|hover:|focus:|active:|data-\[.*?\]:)*border-(red|blue|green|yellow|purple|pink|indigo|orange|amber|emerald|teal|cyan|sky|violet|fuchsia|rose|slate|gray|zinc|neutral|stone|black|white|\[(?:#|rgb|hsl|oklch|color|var\(--color).*?\])/
];
const VARIANT_PREFIX = String.raw`(?:[a-z0-9-]+(?:\[[^\]]*\])?:|\[[^\]]*\]:)*`;
const SCALE_AND_GEOMETRY_UTILITIES = [
  // Font scale overrides (e.g., text-xs, text-2xl, text-lg, text-[14px])
  String.raw`text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|\[\d+.*?\])`,
  // Fixed vertical dimension overrides (e.g., h-12, min-h-16, max-h-20)
  "h-(?!auto|full|screen)",
  "min-h-",
  "max-h-",
  "rounded(-.*)?$",
  // Border width overrides (e.g., border-2, border-4)
  "border-[0-9]+"
];
const PADDING_UTILITIES = [
  "p-",
  "px-",
  "py-",
  "pt-",
  "pb-",
  "pl-",
  "pr-",
  "ps-",
  "pe-"
];
const EXPLICIT_WIDTH_UTILITIES = [
  "w-(?!auto|full)",
  "min-w-(?!0$)",
  "max-w-(?!full)"
];
const FORBIDDEN_GEOMETRY_AND_SCALE_PATTERNS = [
  ...SCALE_AND_GEOMETRY_UTILITIES,
  ...PADDING_UTILITIES,
  ...EXPLICIT_WIDTH_UTILITIES
].map((utility) => new RegExp(`^(!?)${utility}`));
const FORBIDDEN_OVERRIDE_PATTERNS = [
  ...FORBIDDEN_COLOR_PATTERNS,
  ...FORBIDDEN_GEOMETRY_AND_SCALE_PATTERNS
];
const FORBIDDEN_INPUT_OVERRIDE_PATTERNS = [
  ...FORBIDDEN_COLOR_PATTERNS,
  // Palette or arbitrary text, caret, border, and background colors behind any variant.
  new RegExp(
    String.raw`^${VARIANT_PREFIX}!?(?:(?:text|caret|border|bg)-(?:red|blue|green|yellow|purple|pink|indigo|orange|amber|emerald|teal|cyan|sky|violet|fuchsia|rose|slate|gray|zinc|neutral|stone|black|white|\[(?:#|rgb|hsl|oklch|color|var\(--color).*?\])|bg-\[)`
  ),
  ...SCALE_AND_GEOMETRY_UTILITIES.map(
    (utility) => new RegExp(`^${VARIANT_PREFIX}!?${utility}`)
  ),
  ...PADDING_UTILITIES.map(
    (utility) => new RegExp(`^${VARIANT_PREFIX}!?${utility}`)
  )
];
const INPUT_INNER_CLASS_PATTERN = new RegExp(
  String.raw`^${VARIANT_PREFIX}(?:placeholder:|!?(?:text-|leading-|font-|tracking-|caret-|(?:tabular-nums|uppercase|lowercase|capitalize|normal-case|italic|not-italic|truncate)$))`
);
function sanitizeInputClassName(className, hasLabel = false) {
  const tokens = (typeof className === "string" ? className : "").split(/\s+/).filter(
    (cls) => cls !== "" && !FORBIDDEN_INPUT_OVERRIDE_PATTERNS.some((pattern) => pattern.test(cls))
  );
  const layout = tokens.filter((cls) => !INPUT_INNER_CLASS_PATTERN.test(cls)).join(" ");
  return {
    field: hasLabel ? layout : "",
    root: hasLabel ? "" : layout,
    inner: tokens.filter((cls) => INPUT_INNER_CLASS_PATTERN.test(cls)).join(" ")
  };
}
function sanitizeLayoutClassName(className) {
  if (!className || typeof className !== "string") return "";
  return className.split(/\s+/).filter((cls) => {
    const trimmed = cls.trim();
    if (!trimmed) return false;
    return !FORBIDDEN_OVERRIDE_PATTERNS.some(
      (pattern) => pattern.test(trimmed)
    );
  }).join(" ");
}
function sanitizeBadgeClassName(className) {
  if (!className || typeof className !== "string") return "";
  return className.split(/\s+/).filter((cls) => {
    const trimmed = cls.trim();
    if (!trimmed) return false;
    return !FORBIDDEN_GEOMETRY_AND_SCALE_PATTERNS.some(
      (pattern) => pattern.test(trimmed)
    );
  }).join(" ");
}
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const badgeVariants = cva(
  "gc-badge inline-flex items-center shrink-0 max-w-full overflow-hidden whitespace-nowrap text-ellipsis rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium transition-colors select-none shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-muted text-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "text-foreground border-border",
        overlay: "bg-card/50 text-foreground border-transparent"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function Badge({
  className,
  variant,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        badgeVariants({ variant }),
        sanitizeBadgeClassName(className)
      ),
      ...props,
      children: /* @__PURE__ */ jsx("span", { className: "truncate", children })
    }
  );
}

const buttonVariants = cva(
  'gc-button font-sans inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors cursor-pointer relative overflow-visible focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-50 select-none shadow-none max-w-full after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[""]',
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground border border-transparent hover:bg-primary-hover active:opacity-90",
        destructive: "bg-destructive text-destructive-foreground border border-transparent hover:bg-destructive/90",
        outline: "bg-card border border-border text-foreground hover:bg-muted active:bg-accent",
        secondary: "bg-secondary hover:bg-secondary-hover active:bg-secondary-hover/90 text-foreground border border-border/30",
        ghost: "bg-card border border-transparent hover:bg-muted text-foreground",
        link: "text-primary underline-offset-4 hover:underline after:hidden"
      },
      size: {
        default: "h-9 px-4 py-2 rounded-full",
        sm: "h-8 px-3 text-xs rounded-full after:-inset-y-2",
        lg: "h-10 px-6 rounded-full",
        icon: "h-9 w-9 rounded-full p-0 flex items-center justify-center after:-inset-1.5"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx(
      Comp,
      {
        className: cn(
          buttonVariants({ variant, size }),
          sanitizeLayoutClassName(className)
        ),
        ref,
        ...props
      }
    );
  }
);
Button.displayName = "Button";

const Switch = React.forwardRef(({ className, label, description, ...props }, ref) => {
  const switchElement = /* @__PURE__ */ jsx(
    SwitchPrimitives.Root,
    {
      "aria-label": label || props["aria-label"],
      className: cn(
        'gc-switch peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:hover:bg-primary-hover data-[state=unchecked]:bg-accent data-[state=unchecked]:hover:bg-accent-hover data-[state=checked]:forced-colors:bg-[Highlight] data-[state=checked]:forced-colors:border-[Highlight] relative after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-12 after:h-12 after:content-[""] select-none',
        sanitizeLayoutClassName(className)
      ),
      ...props,
      ref,
      children: /* @__PURE__ */ jsx(
        SwitchPrimitives.Thumb,
        {
          className: cn(
            "gc-switch-thumb pointer-events-none block h-5 w-5 rounded-full bg-white data-[state=checked]:bg-primary-foreground forced-colors:bg-[ButtonText] data-[state=checked]:forced-colors:bg-[HighlightText] shadow-none ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
          )
        }
      )
    }
  );
  if (!label && !description) {
    return switchElement;
  }
  return /* @__PURE__ */ jsxs("div", { className: "gc-switch-container flex items-center justify-between gap-3 w-full h-12 -my-1.5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-0.5", children: [
      label && /* @__PURE__ */ jsx("span", { className: "gc-field-label text-sm font-medium text-muted-foreground select-none", children: label }),
      description && /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground font-normal", children: description })
    ] }),
    switchElement
  ] });
});
Switch.displayName = SwitchPrimitives.Root.displayName;

const Checkbox = React.forwardRef(
  ({
    checked,
    defaultChecked,
    onCheckedChange,
    onChange,
    label,
    children,
    ...props
  }, ref) => {
    const handleCheckedChange = (val) => {
      onCheckedChange?.(val);
      if (onChange) {
        if (typeof onChange === "function") {
          try {
            onChange(val);
          } catch {
            onChange({
              target: { checked: val, type: "checkbox" },
              currentTarget: { checked: val, type: "checkbox" },
              stopPropagation: () => {
              },
              preventDefault: () => {
              }
            });
          }
        }
      }
    };
    const effectiveLabel = label || (typeof children === "string" ? children : void 0);
    return /* @__PURE__ */ jsx(
      Switch,
      {
        ref,
        checked,
        defaultChecked,
        onCheckedChange: handleCheckedChange,
        label: effectiveLabel,
        ...props
      }
    );
  }
);
Checkbox.displayName = "Checkbox";

React.createContext(null);
function parseDropdownChildren(children, options) {
  const actionMap = /* @__PURE__ */ new Map();
  let triggerText = "";
  if (options && options.length > 0) {
    const items2 = options.map((opt, idx) => {
      const val = opt.value ?? `item_${idx}`;
      if (opt.onClick) actionMap.set(val, opt.onClick);
      if (opt.onSelect) actionMap.set(val, opt.onSelect);
      return /* @__PURE__ */ jsx(
        "option",
        {
          value: val,
          disabled: opt.disabled,
          className: "bg-card text-foreground",
          children: typeof opt.label === "string" || typeof opt.label === "number" ? opt.label : String(opt.value)
        },
        val
      );
    });
    return { triggerText: "", items: items2, actionMap };
  }
  const items = [];
  const extractText = (node) => {
    if (typeof node === "string" || typeof node === "number") {
      return String(node);
    }
    if (Array.isArray(node)) return node.map(extractText).join(" ");
    if (React.isValidElement(node)) {
      if (node.props && node.props.children) {
        return extractText(node.props.children);
      }
    }
    return "";
  };
  const walk = (nodes) => {
    React.Children.forEach(nodes, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === DropdownMenuTrigger || child.props && typeof child.props.className === "string" && child.props.className.includes("gc-dropdown-trigger")) {
        const text = extractText(child.props.children).trim();
        if (text) {
          triggerText = text;
        }
        return;
      }
      if (child.type === "option") {
        const val = child.props.value !== void 0 ? String(child.props.value) : `opt_${items.length}`;
        if (child.props.onClick) actionMap.set(val, child.props.onClick);
        items.push(
          /* @__PURE__ */ jsx(
            "option",
            {
              value: val,
              disabled: child.props.disabled,
              className: "bg-card text-foreground",
              children: child.props.children
            },
            val
          )
        );
        return;
      }
      if (child.type === "optgroup") {
        items.push(
          /* @__PURE__ */ jsx(
            "optgroup",
            {
              label: child.props.label,
              className: "bg-card text-foreground font-semibold",
              children: child.props.children
            },
            child.props.label ?? items.length
          )
        );
        return;
      }
      if (child.type === DropdownMenuItem || child.props && ("onSelect" in child.props || "onClick" in child.props && !("type" in child.props && child.props.type === "button") && !("href" in child.props)) || child.props && typeof child.props.className === "string" && child.props.className.includes("gc-dropdown-item")) {
        const labelText = extractText(child.props.children).trim() || "Option";
        const val = child.props.value !== void 0 ? String(child.props.value) : labelText;
        const handler = child.props.onSelect || child.props.onClick;
        if (handler) {
          actionMap.set(val, handler);
        }
        items.push(
          /* @__PURE__ */ jsx(
            "option",
            {
              value: val,
              disabled: child.props.disabled,
              className: "bg-card text-foreground",
              children: labelText
            },
            val
          )
        );
        return;
      }
      if (child.type === DropdownMenuLabel || child.props && typeof child.props.className === "string" && child.props.className.includes("gc-dropdown-label")) {
        const labelText = extractText(child.props.children).trim();
        if (labelText) {
          items.push(
            /* @__PURE__ */ jsxs(
              "option",
              {
                value: "",
                disabled: true,
                className: "bg-muted text-muted-foreground font-semibold text-xs",
                children: [
                  "── ",
                  labelText,
                  " ──"
                ]
              },
              `label_${items.length}`
            )
          );
        }
        return;
      }
      if (child.type === DropdownMenuSeparator || child.props && typeof child.props.className === "string" && child.props.className.includes("gc-dropdown-separator")) {
        items.push(
          /* @__PURE__ */ jsx(
            "option",
            {
              value: "",
              disabled: true,
              className: "bg-card text-muted-foreground text-xs",
              children: "────────────────"
            },
            `sep_${items.length}`
          )
        );
        return;
      }
      if (child.type === DropdownMenuGroup || child.props && typeof child.props.className === "string" && child.props.className.includes("gc-dropdown-group")) {
        walk(child.props.children);
        return;
      }
      if (child.props && child.props.children) {
        walk(child.props.children);
      }
    });
  };
  walk(children);
  return { triggerText, items, actionMap };
}
const DropdownMenu = React.forwardRef(
  ({
    value: controlledValue,
    defaultValue,
    onValueChange,
    onChange,
    open = false,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
    placeholder,
    label,
    options,
    name,
    className,
    children,
    ...props
  }, ref) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const isControlled = controlledValue !== void 0;
    const currentValue = isControlled ? controlledValue : uncontrolledValue;
    const { triggerText, items, actionMap } = React.useMemo(
      () => parseDropdownChildren(children, options),
      [children, options]
    );
    const displayPlaceholder = placeholder || triggerText || "Select option";
    const handleSelectChange = (e) => {
      const nextValue = e.target.value;
      if (!nextValue) return;
      const actionHandler = actionMap.get(nextValue);
      if (!isControlled) {
        if (actionMap.has(nextValue)) {
          setUncontrolledValue("");
        } else {
          setUncontrolledValue(nextValue);
        }
      }
      if (actionHandler) {
        actionHandler(e);
      }
      onValueChange?.(nextValue);
      if (onChange) {
        if (typeof onChange === "function") {
          try {
            onChange(nextValue);
          } catch {
            onChange(e);
          }
        }
      }
      if (actionHandler) {
        e.target.value = "";
      }
    };
    const dropdownElement = /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(
          "gc-dropdown-root relative inline-block w-full rounded-lg bg-muted border border-border h-9 transition-colors hover:bg-secondary-hover has-[:disabled]:hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card forced-colors:has-[:focus-visible]:outline-2 forced-colors:has-[:focus-visible]:outline-[Highlight] forced-colors:has-[:focus-visible]:outline-offset-2",
          sanitizeLayoutClassName(className)
        ),
        children: [
          /* @__PURE__ */ jsxs(
            "select",
            {
              ref,
              value: currentValue ?? "",
              onChange: handleSelectChange,
              disabled,
              name,
              "aria-label": label || displayPlaceholder,
              className: "w-full h-12 -my-1.5 appearance-none bg-transparent ps-3 pe-9 text-sm font-medium text-foreground rounded-lg focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
              ...props,
              children: [
                (!currentValue || actionMap.has(currentValue)) && /* @__PURE__ */ jsx(
                  "option",
                  {
                    value: "",
                    disabled: true,
                    hidden: true,
                    className: "bg-card text-muted-foreground",
                    children: displayPlaceholder
                  }
                ),
                items
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "svg",
            {
              className: "h-4 w-4 shrink-0 text-muted-foreground pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2",
              xmlns: "http://www.w3.org/2000/svg",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" })
            }
          )
        ]
      }
    );
    if (!label) {
      return dropdownElement;
    }
    return /* @__PURE__ */ jsxs("div", { className: "gc-dropdown-field flex flex-col gap-1.5 w-full", children: [
      /* @__PURE__ */ jsx("span", { className: "gc-field-label text-sm font-medium text-muted-foreground", children: label }),
      dropdownElement
    ] });
  }
);
DropdownMenu.displayName = "DropdownMenu";
const DropdownMenuTrigger = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  "div",
  {
    ref,
    className: cn(
      "gc-dropdown-trigger hidden",
      sanitizeLayoutClassName(className)
    ),
    ...props,
    children
  }
));
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";
const DropdownMenuContent = React.forwardRef(({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-dropdown-content hidden", children }));
DropdownMenuContent.displayName = "DropdownMenuContent";
const DropdownMenuItem = React.forwardRef(({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-dropdown-item hidden", children }));
DropdownMenuItem.displayName = "DropdownMenuItem";
const DropdownMenuLabel = React.forwardRef(({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-dropdown-label hidden", children }));
DropdownMenuLabel.displayName = "DropdownMenuLabel";
const DropdownMenuSeparator = React.forwardRef((props, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-dropdown-separator hidden", ...props }));
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";
const DropdownMenuGroup = React.forwardRef(({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-dropdown-group hidden", children }));
DropdownMenuGroup.displayName = "DropdownMenuGroup";

const Input = React.forwardRef(
  ({ className, type, label, ...props }, ref) => {
    const {
      field: fieldLayoutClass,
      root: rootLayoutClass,
      inner: innerInputClass
    } = sanitizeInputClassName(className, Boolean(label));
    const inputEl = /* @__PURE__ */ jsx(
      "div",
      {
        className: cn(
          "gc-input-root relative inline-flex items-center w-full h-9 rounded-lg bg-muted border border-border transition-colors hover:bg-secondary-hover has-[:disabled]:hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card forced-colors:has-[:focus-visible]:outline-2 forced-colors:has-[:focus-visible]:outline-[Highlight] forced-colors:has-[:focus-visible]:outline-offset-2 has-[:disabled]:opacity-50 has-[:disabled]:cursor-not-allowed",
          rootLayoutClass
        ),
        children: /* @__PURE__ */ jsx(
          "input",
          {
            type,
            "aria-label": props["aria-label"] || label,
            className: cn(
              "gc-input w-full h-12 -my-1.5 bg-transparent rounded-lg text-sm font-medium px-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed shadow-none",
              type === "number" && "text-end tabular-nums",
              innerInputClass
            ),
            ref,
            ...props
          }
        )
      }
    );
    if (!label) return inputEl;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(
          "gc-input-field flex flex-col gap-1.5 w-full",
          fieldLayoutClass
        ),
        children: [
          /* @__PURE__ */ jsx("span", { className: "gc-field-label text-sm font-medium text-muted-foreground", children: label }),
          inputEl
        ]
      }
    );
  }
);
Input.displayName = "Input";

React.createContext(
  null
);

const Progress = React.forwardRef(({ className, value = 0, indicatorClassName, ...props }, ref) => {
  const clampedValue = Math.min(100, Math.max(0, value ?? 0));
  return /* @__PURE__ */ jsx(
    ProgressPrimitive.Root,
    {
      ref,
      className: cn(
        "gc-progress relative h-2 w-full overflow-hidden rounded-full bg-accent forced-colors:bg-[Canvas] forced-colors:border forced-colors:border-[CanvasText]",
        sanitizeLayoutClassName(className)
      ),
      ...props,
      children: /* @__PURE__ */ jsx(
        ProgressPrimitive.Indicator,
        {
          className: cn(
            "gc-progress-indicator h-full w-full flex-1 bg-primary forced-colors:bg-[Highlight] transition-all duration-150 ease-out",
            sanitizeLayoutClassName(indicatorClassName)
          ),
          style: { transform: `translateX(-${100 - clampedValue}%)` }
        }
      )
    }
  );
});
Progress.displayName = ProgressPrimitive.Root.displayName;

React.createContext(null);
function parseSelectOptions(children, options) {
  if (options && options.length > 0) {
    return options.map((opt) => /* @__PURE__ */ jsx(
      "option",
      {
        value: opt.value,
        disabled: opt.disabled,
        className: "bg-card text-foreground",
        children: typeof opt.label === "string" || typeof opt.label === "number" ? opt.label : String(opt.value)
      },
      opt.value
    ));
  }
  const elements = [];
  const walk = (nodes) => {
    React.Children.forEach(nodes, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === "option") {
        elements.push(
          /* @__PURE__ */ jsx(
            "option",
            {
              value: child.props.value,
              disabled: child.props.disabled,
              className: "bg-card text-foreground",
              children: child.props.children
            },
            child.props.value ?? elements.length
          )
        );
        return;
      }
      if (child.type === "optgroup") {
        elements.push(
          /* @__PURE__ */ jsx(
            "optgroup",
            {
              label: child.props.label,
              className: "bg-card text-foreground font-semibold",
              children: parseSelectOptions(child.props.children)
            },
            child.props.label ?? elements.length
          )
        );
        return;
      }
      if (child.type === SelectItem || child.props && "value" in child.props && !("type" in child.props && child.props.type === "button") && !("href" in child.props)) {
        const val = child.props.value;
        if (val !== void 0) {
          let labelText = "";
          if (typeof child.props.children === "string" || typeof child.props.children === "number") {
            labelText = String(child.props.children);
          } else {
            labelText = React.Children.toArray(child.props.children).map(
              (c) => typeof c === "string" || typeof c === "number" ? c : ""
            ).join("") || String(val);
          }
          elements.push(
            /* @__PURE__ */ jsx(
              "option",
              {
                value: val,
                disabled: child.props.disabled,
                className: "bg-card text-foreground",
                children: labelText || val
              },
              val
            )
          );
          return;
        }
      }
      if (child.type === SelectGroup) {
        let groupLabel = "";
        const groupChildren = [];
        React.Children.forEach(child.props.children, (gc) => {
          if (React.isValidElement(gc) && (gc.type === SelectLabel || gc.props && typeof gc.props.className === "string" && gc.props.className.includes("gc-select-label"))) {
            groupLabel = typeof gc.props.children === "string" ? gc.props.children : "";
          } else {
            groupChildren.push(gc);
          }
        });
        elements.push(
          /* @__PURE__ */ jsx(
            "optgroup",
            {
              label: groupLabel,
              className: "bg-card text-foreground font-semibold",
              children: parseSelectOptions(groupChildren)
            },
            groupLabel || elements.length
          )
        );
        return;
      }
      if (child.props && child.props.children) {
        walk(child.props.children);
      }
    });
  };
  walk(children);
  return elements;
}
const Select = React.forwardRef(
  ({
    value: controlledValue,
    defaultValue,
    onValueChange,
    onChange,
    open = false,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
    placeholder,
    label,
    options,
    name,
    className,
    children,
    ...props
  }, ref) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const isControlled = controlledValue !== void 0;
    const currentValue = isControlled ? controlledValue : uncontrolledValue;
    const handleSelectChange = (e) => {
      const nextValue = e.target.value;
      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
      if (onChange) {
        if (typeof onChange === "function") {
          try {
            onChange(nextValue);
          } catch {
            onChange(e);
          }
        }
      }
    };
    const parsedOptions = React.useMemo(
      () => parseSelectOptions(children, options),
      [children, options]
    );
    const selectElement = /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(
          "gc-select-root relative inline-block w-full rounded-lg bg-muted border border-border h-9 transition-colors hover:bg-secondary-hover has-[:disabled]:hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card forced-colors:has-[:focus-visible]:outline-2 forced-colors:has-[:focus-visible]:outline-[Highlight] forced-colors:has-[:focus-visible]:outline-offset-2",
          sanitizeLayoutClassName(className)
        ),
        children: [
          /* @__PURE__ */ jsxs(
            "select",
            {
              ref,
              value: currentValue ?? "",
              onChange: handleSelectChange,
              disabled,
              name,
              "aria-label": label || props["aria-label"] || placeholder || "Select option",
              className: "w-full h-12 -my-1.5 appearance-none bg-transparent ps-3 pe-9 text-sm font-medium text-foreground rounded-lg focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
              ...props,
              children: [
                placeholder && !currentValue && /* @__PURE__ */ jsx(
                  "option",
                  {
                    value: "",
                    disabled: true,
                    hidden: true,
                    className: "bg-card text-muted-foreground",
                    children: placeholder
                  }
                ),
                parsedOptions
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "svg",
            {
              className: "h-4 w-4 shrink-0 text-muted-foreground pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2",
              xmlns: "http://www.w3.org/2000/svg",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" })
            }
          )
        ]
      }
    );
    if (!label) {
      return selectElement;
    }
    return /* @__PURE__ */ jsxs("div", { className: "gc-select-field flex flex-col gap-1.5 w-full", children: [
      /* @__PURE__ */ jsx("span", { className: "gc-field-label text-sm font-medium text-muted-foreground", children: label }),
      selectElement
    ] });
  }
);
Select.displayName = "Select";
const SelectTrigger = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  "div",
  {
    ref,
    className: cn(
      "gc-select-trigger hidden",
      sanitizeLayoutClassName(className)
    ),
    ...props,
    children
  }
));
SelectTrigger.displayName = "SelectTrigger";
const SelectContent = React.forwardRef(({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-select-content hidden", children }));
SelectContent.displayName = "SelectContent";
const SelectItem = React.forwardRef(
  ({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-select-item hidden", children })
);
SelectItem.displayName = "SelectItem";
const SelectGroup = React.forwardRef(
  ({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-select-group hidden", children })
);
SelectGroup.displayName = "SelectGroup";
const SelectLabel = React.forwardRef(
  ({ children }, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-select-label hidden", children })
);
SelectLabel.displayName = "SelectLabel";
const SelectSeparator = React.forwardRef((props, ref) => /* @__PURE__ */ jsx("div", { ref, className: "gc-select-separator hidden", ...props }));
SelectSeparator.displayName = "SelectSeparator";

const MIN_READOUT_CHARS = 3;
const MAX_READOUT_CHARS = 12;
const sliderWidthRegistry = /* @__PURE__ */ new Map();
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
function syncGlobalSliderReadoutWidth() {
  if (typeof document === "undefined") return;
  let globalMax = MIN_READOUT_CHARS;
  sliderWidthRegistry.forEach((chars) => {
    if (chars > globalMax) {
      globalMax = chars;
    }
  });
  const clamped = Math.min(
    MAX_READOUT_CHARS,
    Math.max(MIN_READOUT_CHARS, globalMax)
  );
  document.documentElement.style.setProperty(
    "--gc-slider-value-width",
    `${clamped}ch`
  );
}
function computeSliderMaxChars(minVal, maxVal, step, formatOpts, currentDisplayLen) {
  let maxLen = Math.max(MIN_READOUT_CHARS, currentDisplayLen);
  const candidates = /* @__PURE__ */ new Set([minVal, maxVal]);
  if (minVal <= 0 && maxVal >= 0) {
    candidates.add(0);
  }
  const span = maxVal - minVal;
  if (span > 0) {
    const validStep = step && Number.isFinite(step) && step > 0 ? step : void 0;
    const totalSteps = validStep ? Math.round(span / validStep) : 24;
    if (validStep && totalSteps <= 60) {
      for (let i = 0; i <= totalSteps; i++) {
        candidates.add(minVal + i * validStep);
      }
    } else {
      const samples = 24;
      for (let i = 0; i <= samples; i++) {
        const raw = minVal + span * i / samples;
        const snapped = validStep ? minVal + Math.round((raw - minVal) / validStep) * validStep : raw;
        candidates.add(Math.min(maxVal, Math.max(minVal, snapped)));
      }
      if (validStep) {
        candidates.add(Math.min(maxVal, minVal + validStep));
        candidates.add(Math.max(minVal, maxVal - validStep));
      }
    }
  }
  candidates.forEach((v) => {
    const formatted = formatSliderValue(v, step, formatOpts);
    let widthCh = 0;
    for (const ch of formatted) {
      if ("%‰MWmw@&—".includes(ch)) {
        widthCh += 1.65;
      } else if (".,:;!|'′″".includes(ch)) {
        widthCh += 0.65;
      } else if (ch.charCodeAt(0) > 127) {
        widthCh += 1.5;
      } else {
        widthCh += 1;
      }
    }
    const estimatedChars = Math.ceil(widthCh);
    if (estimatedChars > maxLen) {
      maxLen = estimatedChars;
    }
  });
  return Math.min(MAX_READOUT_CHARS, maxLen);
}
function formatSliderValue(val, step, options) {
  if (val === void 0 || val === null || val === "") return "";
  const num = typeof val === "number" ? val : Number(val);
  if (isNaN(num)) return String(val);
  const customFormatter = options?.formatValue || options?.valueFormatter;
  if (customFormatter) {
    try {
      return customFormatter(num);
    } catch {
    }
  }
  if (options?.formatOptions) {
    try {
      const locale = typeof document !== "undefined" ? document.documentElement.lang || void 0 : void 0;
      return new Intl.NumberFormat(locale, options.formatOptions).format(num);
    } catch {
    }
  }
  let formattedNum = "";
  if (step && Number.isFinite(step)) {
    const stepStr = step.toString();
    const decimals = stepStr.includes(".") ? stepStr.split(".")[1].length : 0;
    formattedNum = num.toFixed(Math.min(decimals, 2));
  } else {
    formattedNum = Number.isInteger(num) ? num.toString() : Number(num.toFixed(2)).toString();
  }
  const prefix = options?.prefix ?? "";
  const rawSuffix = options?.unit ?? options?.suffix ?? "";
  const suffix = rawSuffix.trimStart();
  const noSpaceBefore = /^[/°′″%×:]/.test(suffix);
  const spacer = suffix && !noSpaceBefore ? " " : "";
  return `${prefix}${formattedNum}${spacer}${suffix}`;
}
const Slider = React.forwardRef(
  ({
    className,
    label,
    prefix,
    unit,
    suffix,
    formatValue,
    valueFormatter,
    formatOptions,
    showValue = true,
    value,
    defaultValue,
    onValueChange,
    onChange,
    step,
    ...props
  }, ref) => {
    const normalizedValue = value !== void 0 ? Array.isArray(value) ? value : [Number(value)] : void 0;
    const normalizedDefaultValue = defaultValue !== void 0 ? Array.isArray(defaultValue) ? defaultValue : [Number(defaultValue)] : void 0;
    const [uncontrolledValue, setUncontrolledValue] = React.useState(normalizedDefaultValue);
    const currentVal = normalizedValue ?? uncontrolledValue ?? normalizedDefaultValue ?? [props.min ?? 0];
    const rawDisplayVal = Array.isArray(currentVal) ? currentVal[0] : currentVal;
    const formatOpts = {
      prefix,
      unit,
      suffix,
      formatValue,
      valueFormatter,
      formatOptions
    };
    const displayVal = formatSliderValue(rawDisplayVal, step, formatOpts);
    const minVal = props.min ?? 0;
    const maxVal = props.max ?? 100;
    const instanceIdRef = React.useRef(null);
    if (!instanceIdRef.current) {
      instanceIdRef.current = Symbol("gc-slider");
    }
    const maxCharsRef = React.useRef(MIN_READOUT_CHARS);
    const scannedMaxChars = computeSliderMaxChars(
      minVal,
      maxVal,
      step,
      formatOpts,
      displayVal.length
    );
    if (scannedMaxChars > maxCharsRef.current) {
      maxCharsRef.current = scannedMaxChars;
    }
    const maxChars = maxCharsRef.current;
    useIsomorphicLayoutEffect(() => {
      const id = instanceIdRef.current;
      if (showValue) {
        sliderWidthRegistry.set(id, maxChars);
        syncGlobalSliderReadoutWidth();
      }
      return () => {
        sliderWidthRegistry.delete(id);
        syncGlobalSliderReadoutWidth();
      };
    }, [showValue, maxChars]);
    const handleValueChange = (val) => {
      if (normalizedValue === void 0) {
        setUncontrolledValue(val);
      }
      onValueChange?.(val);
      onChange?.(val);
    };
    const sliderElement = /* @__PURE__ */ jsxs(
      SliderPrimitive.Root,
      {
        ref,
        value: normalizedValue,
        defaultValue: normalizedDefaultValue,
        onValueChange: handleValueChange,
        step,
        className: cn(
          "gc-slider relative flex items-center grow touch-none select-none h-12 -my-1.5 cursor-pointer",
          sanitizeLayoutClassName(className)
        ),
        ...props,
        children: [
          /* @__PURE__ */ jsx(SliderPrimitive.Track, { className: "gc-slider-track relative grow rounded-full h-1 !bg-accent overflow-hidden forced-colors:h-1.5 forced-colors:!bg-[Canvas] forced-colors:border forced-colors:border-[CanvasText]", children: /* @__PURE__ */ jsx(SliderPrimitive.Range, { className: "gc-slider-range absolute h-full bg-primary rounded-full forced-colors:bg-[Highlight]" }) }),
          /* @__PURE__ */ jsx(
            SliderPrimitive.Thumb,
            {
              "aria-label": label || props["aria-label"] || "Slider",
              style: { width: "18px", height: "18px" },
              className: "gc-slider-thumb block w-[18px] h-[18px] rounded-full bg-primary border-none forced-colors:border-2 forced-colors:border-solid forced-colors:border-[Canvas] forced-colors:bg-[Highlight] forced-colors:outline-1 forced-colors:outline-solid forced-colors:outline-[CanvasText] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-[Highlight] forced-colors:focus-visible:outline-offset-2 shadow-none transition-all hover:bg-primary-hover hover:ring-4 hover:ring-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:hover:ring-2 focus-visible:hover:ring-primary disabled:pointer-events-none disabled:opacity-50 relative after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-12 after:h-12 after:content-[''] cursor-grab active:cursor-grabbing shrink-0"
            }
          )
        ]
      }
    );
    if (!label && !showValue) {
      return sliderElement;
    }
    return /* @__PURE__ */ jsxs("div", { className: "gc-slider-container flex flex-col gap-1.5 w-full", children: [
      label && /* @__PURE__ */ jsx("span", { className: "gc-slider-label gc-field-label text-sm font-medium text-muted-foreground truncate", children: label }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 w-full h-9", children: [
        sliderElement,
        showValue && /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              minWidth: `var(--gc-slider-value-width, ${maxChars}ch)`
            },
            className: "gc-slider-value text-sm font-medium text-foreground tabular-nums text-end shrink-0 whitespace-nowrap min-w-[3ch]",
            children: displayVal
          }
        )
      ] })
    ] });
  }
);
Slider.displayName = SliderPrimitive.Root.displayName;

const toggleVariants = cva(
  'gc-toggle-group-item inline-flex items-center justify-center text-sm font-medium text-muted-foreground transition-colors cursor-pointer relative overflow-visible select-none focus-visible:z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-muted disabled:pointer-events-none disabled:opacity-50 hover:text-foreground hover:bg-secondary-hover/60 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary-hover data-[state=on]:hover:text-primary-foreground data-[state=on]:forced-colors:[forced-color-adjust:none] data-[state=on]:forced-colors:bg-[Highlight] data-[state=on]:forced-colors:text-[HighlightText] data-[state=on]:hover:forced-colors:bg-[Highlight] data-[state=on]:hover:forced-colors:text-[HighlightText] shadow-none after:absolute after:-inset-y-2.5 after:inset-x-0 after:content-[""]',
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-border hover:bg-muted"
      },
      size: {
        default: "h-7 px-3 rounded-full",
        sm: "h-7 px-3 rounded-full",
        lg: "h-7 px-3 rounded-full"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
const ToggleGroupContext = React.createContext({
  size: "default",
  variant: "default"
});
const ToggleGroup = React.forwardRef(
  ({
    className,
    variant,
    size,
    label,
    threshold = 4,
    minItemWidth = 125,
    children,
    ...props
  }, ref) => {
    const childArray = React.Children.toArray(children).filter(
      React.isValidElement
    );
    const itemCount = childArray.length;
    const maxItemChars = childArray.reduce((maxLen, child) => {
      const rawText = React.Children.toArray(child.props.children).map(
        (c) => typeof c === "string" || typeof c === "number" ? String(c) : ""
      ).join("").trim();
      return Math.max(maxLen, rawText.length);
    }, 0);
    const effectiveMinItemWidth = computeToggleItemMinWidth(
      minItemWidth,
      maxItemChars
    );
    const containerRef = React.useRef(null);
    const [isNarrow, setIsNarrow] = React.useState(false);
    React.useEffect(() => {
      if (props.type !== "single" || itemCount === 0 || effectiveMinItemWidth <= 0) {
        setIsNarrow(false);
        return;
      }
      const el = containerRef.current;
      if (!el) return;
      const requiredWidth = itemCount * effectiveMinItemWidth;
      const checkWidth = (width) => {
        if (width > 0) {
          setIsNarrow(width < requiredWidth);
        }
      };
      checkWidth(el.getBoundingClientRect().width);
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const width = entry.contentRect?.width ?? el.getBoundingClientRect().width;
          checkWidth(width);
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, [props.type, itemCount, effectiveMinItemWidth]);
    const shouldRenderSelect = props.type === "single" && (itemCount >= threshold || maxItemChars > 22 || isNarrow);
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref: containerRef,
        className: "gc-toggle-group-container flex flex-col gap-1.5 w-full",
        children: [
          label && /* @__PURE__ */ jsx("span", { className: "gc-field-label text-sm font-medium text-muted-foreground", children: label }),
          shouldRenderSelect ? /* @__PURE__ */ jsxs(
            "div",
            {
              ref,
              className: cn(
                "gc-select-root relative inline-block w-full rounded-lg bg-muted border border-border h-9 transition-colors hover:bg-secondary-hover has-[:disabled]:hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card forced-colors:has-[:focus-visible]:outline-2 forced-colors:has-[:focus-visible]:outline-[Highlight] forced-colors:has-[:focus-visible]:outline-offset-2",
                sanitizeLayoutClassName(className)
              ),
              children: [
                /* @__PURE__ */ jsx(
                  "select",
                  {
                    value: props.value,
                    defaultValue: props.defaultValue,
                    onChange: (e) => {
                      if (props.onValueChange) {
                        props.onValueChange(e.target.value);
                      }
                    },
                    disabled: props.disabled,
                    "aria-label": label || props["aria-label"] || "Select option",
                    className: "w-full h-12 -my-1.5 appearance-none bg-transparent ps-3 pe-9 text-sm font-medium text-foreground rounded-lg focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                    children: childArray.map((child) => /* @__PURE__ */ jsx(
                      "option",
                      {
                        value: child.props.value,
                        disabled: child.props.disabled,
                        className: "bg-card text-foreground",
                        children: typeof child.props.children === "string" || typeof child.props.children === "number" ? child.props.children : child.props.value
                      },
                      child.props.value
                    ))
                  }
                ),
                /* @__PURE__ */ jsx(
                  "svg",
                  {
                    className: "h-4 w-4 shrink-0 text-muted-foreground pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2",
                    xmlns: "http://www.w3.org/2000/svg",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" })
                  }
                )
              ]
            }
          ) : /* @__PURE__ */ jsx(
            ToggleGroupPrimitive.Root,
            {
              ref,
              "aria-label": label || props["aria-label"],
              className: cn(
                "gc-toggle-group flex items-center justify-center gap-1 rounded-full bg-muted border border-border/40 forced-colors:border-[CanvasText] h-9 p-1 w-full",
                sanitizeLayoutClassName(className)
              ),
              ...props,
              children: /* @__PURE__ */ jsx(ToggleGroupContext.Provider, { value: { variant, size }, children })
            }
          )
        ]
      }
    );
  }
);
ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;
const ToggleGroupItem = React.forwardRef(({ className, children, variant, size, ...props }, ref) => {
  const context = React.useContext(ToggleGroupContext);
  return /* @__PURE__ */ jsx(
    ToggleGroupPrimitive.Item,
    {
      ref,
      className: cn(
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size
        }),
        "flex-1 min-w-0 text-center",
        sanitizeLayoutClassName(className)
      ),
      ...props,
      children: /* @__PURE__ */ jsx("span", { className: "truncate block w-full min-w-0", children })
    }
  );
});
ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;
function computeToggleItemMinWidth(minItemWidth, maxItemChars) {
  if (minItemWidth <= 0) return 0;
  return Math.max(minItemWidth, Math.ceil(maxItemChars * 8 + 32));
}

const TooltipContent = React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(
  TooltipPrimitive.Content,
  {
    ref,
    sideOffset,
    className: cn(
      "gc-tooltip-content z-50 overflow-hidden rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground shadow-none border border-transparent animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 select-none pointer-events-none",
      sanitizeLayoutClassName(className)
    ),
    ...props
  }
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

const LANG = "ru";
const DIR = "ltr";
const iso = (s) => String(s);
const nf = (o) => new Intl.NumberFormat(LANG, { ...o, numberingSystem: "latn" });
const fmt = (v, digits = 1, unit = "") => {
  const n = nf({ minimumFractionDigits: digits, maximumFractionDigits: digits }).format(
    Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v
  );
  return iso(n + unit);
};
const fmtPct = (ratio, digits = 0) => iso(nf({ style: "percent", maximumFractionDigits: digits }).format(ratio));
const MAX_UPGRADE_LEVEL = 4;
const UPGRADE_COSTS = {
  damage: [150, 300, 500, 800],
  fireRate: [150, 300, 500, 800],
  armor: [120, 250, 450, 700],
  ak47: 350,
  acid: 1e3,
  medkitSingle: 75,
  medkitDouble: 130,
  grenade: 95,
  bodyArmor: 110,
  stimulant: 90,
  ammoPack: 55,
  ammoLargePack: 110
};
const WEAPON_MAG_SIZES = {
  rifle: 12,
  blaster: 18,
  ak47: 30,
  acid: 50
};
const WEAPON_RELOAD_DURATIONS = {
  rifle: 1.45,
  blaster: 1.25,
  ak47: 1.75,
  acid: 1.9
};
const MAX_RESERVE_AMMO = 240;
const INITIAL_RESERVE_AMMO = 60;
const AMMO_PACK_SMALL = 30;
const AMMO_PACK_LARGE = 75;
const MEDKIT_USE_DURATION = 2.4;
const MEDKIT_SLOW_FACTOR = 0.42;
const MEDKIT_HEAL_AMOUNT = 60;
const MAX_MEDKIT_STACK = 4;
const MAX_GRENADE_STACK = 4;
const GRENADE_RADIUS = 7.2;
const GRENADE_DAMAGE = 9.5;
const MAX_SHIELD_ARMOR = 100;
const BODY_ARMOR_GAIN = 50;
const MAX_STIMULANT_STACK = 3;
const STIMULANT_DURATION = 8;
const STIMULANT_SPEED_MULT = 1.48;
function FallbackComponent() {
  return /* @__PURE__ */ jsx("div", { dir: DIR, lang: LANG, className: "p-5 text-error text-sm font-medium", children: "Произошла ошибка при загрузке 3D-игры." });
}
function App() {
  return /* @__PURE__ */ jsx(ErrorBoundary, { FallbackComponent, children: /* @__PURE__ */ jsx(Widget, {}) });
}
function Widget() {
  const [sensitivity, setSensitivity] = useState(50);
  const [fov, setFov] = useState(65);
  const [autoAim, setAutoAim] = useState(false);
  const [controlMode, setControlMode] = useState("touch");
  const [pcMouseLookMode, setPcMouseLookMode] = useState("toggle");
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isMouseLookActive, setIsMouseLookActive] = useState(false);
  const [hudScale, setHudScale] = useState("normal");
  const [uiAuto, setUiAuto] = useState(computeUiAuto);
  useEffect(() => {
    const f = () => setUiAuto(computeUiAuto());
    window.addEventListener("resize", f);
    window.addEventListener("orientationchange", f);
    return () => {
      window.removeEventListener("resize", f);
      window.removeEventListener("orientationchange", f);
    };
  }, []);
  const [graphicsMode, setGraphicsMode] = useState("vector");
  const [deathEffect, setDeathEffect] = useState("blood");
  const [pixelResolution, setPixelResolution] = useState(4);
  const [realisticSettings, setRealisticSettings] = useState({
    fogDensity: 35,
    specularBloom: 65,
    shadowQuality: "high",
    muzzleLighting: true,
    drawDistance: 190,
    bulletImpacts: true,
    grenadeSmoke: true,
    muzzleSparks: true
  });
  const [weaponType, setWeaponType] = useState("rifle");
  const [isPaused, setIsPaused] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDead, setIsDead] = useState(false);
  useEffect(() => {
    const f = () => { if (document.hidden) setIsPaused(true); };
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  const [ak47Unlocked, setAk47Unlocked] = useState(false);
  const [acidUnlocked, setAcidUnlocked] = useState(false);
  const [upgrades, setUpgrades] = useState({
    damage: 0,
    fireRate: 0,
    armor: 0
  });
  const [hudScore, setHudScore] = useState(0);
  const [hudCoins, setHudCoins] = useState(280);
  const [hudEnemies, setHudEnemies] = useState(11);
  const [hudHealth, setHudHealth] = useState(100);
  const [hudShield, setHudShield] = useState(25);
  const [hudMedkits, setHudMedkits] = useState(1);
  const [hudGrenades, setHudGrenades] = useState(2);
  const [hudStimulants, setHudStimulants] = useState(1);
  const [hudMagAmmo, setHudMagAmmo] = useState({
    rifle: WEAPON_MAG_SIZES.rifle,
    blaster: WEAPON_MAG_SIZES.blaster,
    ak47: WEAPON_MAG_SIZES.ak47,
    acid: WEAPON_MAG_SIZES.acid
  });
  const [hudReserveAmmo, setHudReserveAmmo] = useState(INITIAL_RESERVE_AMMO);
  const [reloadProgress, setReloadProgress] = useState(0);
  const [ammoPickupBanner, setAmmoPickupBanner] = useState(null);
  const [stimTimerHud, setStimTimerHud] = useState(0);
  const [medkitProgress, setMedkitProgress] = useState(0);
  const [hitMarker, setHitMarker] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);
  const [autoAimLocked, setAutoAimLocked] = useState(false);
  const canvasRef = useRef(null);
  const sensitivityRef = useRef(sensitivity);
  const fovRef = useRef(fov);
  const autoAimRef = useRef(autoAim);
  const controlModeRef = useRef(controlMode);
  const pcMouseLookModeRef = useRef(pcMouseLookMode);
  const toggleMouseLookRequestedRef = useRef(false);
  const isJumpHeldRef = useRef(false);
  const graphicsModeRef = useRef(graphicsMode);
  const deathEffectRef = useRef(deathEffect);
  const pixelResolutionRef = useRef(pixelResolution);
  const realisticSettingsRef = useRef(realisticSettings);
  const weaponTypeRef = useRef(weaponType);
  const pausedRef = useRef(isPaused || isShopOpen || isSettingsOpen || isDead);
  const upgradesRef = useRef(upgrades);
  const playerCoinsRef = useRef(280);
  const playerScoreRef = useRef(0);
  const playerHealthRef = useRef(100);
  const playerShieldRef = useRef(25);
  const medkitsRef = useRef(1);
  const grenadesRef = useRef(2);
  const stimulantsRef = useRef(1);
  const magAmmoRef = useRef({
    rifle: WEAPON_MAG_SIZES.rifle,
    blaster: WEAPON_MAG_SIZES.blaster,
    ak47: WEAPON_MAG_SIZES.ak47,
    acid: WEAPON_MAG_SIZES.acid
  });
  const reserveAmmoRef = useRef(INITIAL_RESERVE_AMMO);
  const reloadTimerRef = useRef(0);
  const reloadDurationRef = useRef(1.45);
  const reloadRequestedRef = useRef(false);
  const pickupBannerTimerRef = useRef(null);
  const stimActiveTimerRef = useRef(0);
  const medkitUseTimerRef = useRef(0);
  const throwGrenadeRequestedRef = useRef(false);
  const jumpRequestedRef = useRef(false);
  sensitivityRef.current = sensitivity;
  fovRef.current = fov;
  autoAimRef.current = autoAim;
  controlModeRef.current = controlMode;
  pcMouseLookModeRef.current = pcMouseLookMode;
  graphicsModeRef.current = graphicsMode;
  deathEffectRef.current = deathEffect;
  pixelResolutionRef.current = pixelResolution;
  realisticSettingsRef.current = realisticSettings;
  weaponTypeRef.current = weaponType;
  pausedRef.current = isPaused || isShopOpen || isSettingsOpen || isDead;
  upgradesRef.current = upgrades;
  const hudScaleFactor = (hudScale === "compact" ? 0.85 : hudScale === "large" ? 1.18 : 1) * uiAuto;
  const getMaxHealth = (armorLevel) => 100 + armorLevel * 25;
  const joyVecRef = useRef({ x: 0, y: 0 });
  const joyPointerIdRef = useRef(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const fireRequestedRef = useRef(false);
  const isFiringHeldRef = useRef(false);
  const firePointerIdRef = useRef(null);
  const resetRequestedRef = useRef(false);
  const respawnRequestedRef = useRef(false);
  const hitMarkerTimerRef = useRef(null);
  const damageFlashTimerRef = useRef(null);
  const triggerHitMarker = useCallback((durationMs = 140) => {
    setHitMarker(true);
    if (hitMarkerTimerRef.current !== null) {
      window.clearTimeout(hitMarkerTimerRef.current);
    }
    hitMarkerTimerRef.current = window.setTimeout(() => {
      hitMarkerTimerRef.current = null;
      setHitMarker(false);
    }, durationMs);
  }, []);
  const triggerDamageFlash = useCallback((durationMs = 180) => {
    setDamageFlash(true);
    if (damageFlashTimerRef.current !== null) {
      window.clearTimeout(damageFlashTimerRef.current);
    }
    damageFlashTimerRef.current = window.setTimeout(() => {
      damageFlashTimerRef.current = null;
      setDamageFlash(false);
    }, durationMs);
  }, []);
  const audioCtxRef = useRef(null);
  const lastSoundTimeRef = useRef(0);
  const playShootSound = useCallback((isHit, weapon) => {
    try {
      const perfNow = performance.now();
      if (!isHit && perfNow - lastSoundTimeRef.current < 48) return;
      lastSoundTimeRef.current = perfNow;
      if (!audioCtxRef.current && typeof window !== "undefined") {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (weapon === "acid") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.085);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.095);
      } else if (weapon === "ak47") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      } else if (weapon === "blaster") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.11);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
      if (isHit) {
        const hitOsc = ctx.createOscillator();
        const hitGain = ctx.createGain();
        hitOsc.type = "sine";
        hitOsc.frequency.setValueAtTime(880, now + 0.02);
        hitOsc.frequency.exponentialRampToValueAtTime(1240, now + 0.09);
        hitGain.gain.setValueAtTime(0.12, now + 0.02);
        hitGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
        hitOsc.connect(hitGain);
        hitGain.connect(ctx.destination);
        hitOsc.start(now + 0.02);
        hitOsc.stop(now + 0.1);
      }
    } catch {
    }
  }, []);
  const triggerFire = useCallback(() => {
    if (pausedRef.current) return;
    if (medkitUseTimerRef.current > 0) {
      medkitUseTimerRef.current = 0;
      setMedkitProgress(0);
    }
    const w = weaponTypeRef.current;
    if (magAmmoRef.current[w] <= 0 && reserveAmmoRef.current > 0 && reloadTimerRef.current <= 0) {
      reloadRequestedRef.current = true;
      return;
    }
    fireRequestedRef.current = true;
  }, []);
  const handleReload = useCallback(() => {
    if (pausedRef.current) return;
    const w = weaponTypeRef.current;
    const maxMag = WEAPON_MAG_SIZES[w];
    if (reloadTimerRef.current > 0) return;
    if (magAmmoRef.current[w] >= maxMag) return;
    if (reserveAmmoRef.current <= 0) return;
    if (medkitUseTimerRef.current > 0) {
      medkitUseTimerRef.current = 0;
      setMedkitProgress(0);
    }
    isFiringHeldRef.current = false;
    reloadRequestedRef.current = true;
  }, []);
  const playAmmoSound = useCallback((kind) => {
    try {
      if (!audioCtxRef.current && typeof window !== "undefined") {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === "empty") {
        osc.type = "square";
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (kind === "pickup") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.setValueAtTime(630, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.setValueAtTime(520, now + 0.07);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch {
    }
  }, []);
  const handleUseMedkit = useCallback(() => {
    if (pausedRef.current) return;
    if (medkitsRef.current <= 0) return;
    if (medkitUseTimerRef.current > 0) return;
    const maxHp = getMaxHealth(upgradesRef.current.armor);
    if (playerHealthRef.current >= maxHp) return;
    isFiringHeldRef.current = false;
    if (controlModeRef.current === "pc") {
      medkitsRef.current -= 1;
      playerHealthRef.current = Math.min(maxHp, playerHealthRef.current + MEDKIT_HEAL_AMOUNT);
      setHudMedkits(medkitsRef.current);
      setHudHealth(playerHealthRef.current);
      setMedkitProgress(0);
      return;
    }
    medkitUseTimerRef.current = MEDKIT_USE_DURATION;
    setMedkitProgress(0.01);
  }, []);
  const handleThrowGrenade = useCallback(() => {
    if (pausedRef.current) return;
    if (grenadesRef.current <= 0) return;
    if (medkitUseTimerRef.current > 0) {
      medkitUseTimerRef.current = 0;
      setMedkitProgress(0);
    }
    throwGrenadeRequestedRef.current = true;
  }, []);
  const handleUseStimulant = useCallback(() => {
    if (pausedRef.current) return;
    if (stimulantsRef.current <= 0) return;
    if (stimActiveTimerRef.current > 0) return;
    stimulantsRef.current -= 1;
    stimActiveTimerRef.current = STIMULANT_DURATION;
    setHudStimulants(stimulantsRef.current);
    setStimTimerHud(STIMULANT_DURATION);
  }, []);
  const handleJump = useCallback(() => {
    if (pausedRef.current) return;
    jumpRequestedRef.current = true;
  }, []);
  const handleToggleMouseLook = useCallback(() => {
    if (pausedRef.current || controlModeRef.current !== "pc") return;
    toggleMouseLookRequestedRef.current = true;
  }, []);
  const handleReset = useCallback(() => {
    resetRequestedRef.current = true;
    isFiringHeldRef.current = false;
    firePointerIdRef.current = null;
    joyPointerIdRef.current = null;
    joyVecRef.current = { x: 0, y: 0 };
    setJoyKnob({ x: 0, y: 0 });
    setIsDead(false);
    setIsPaused(false);
    setIsShopOpen(false);
    setIsSettingsOpen(false);
    setAk47Unlocked(false);
    setAcidUnlocked(false);
    setWeaponType("rifle");
    setUpgrades({ damage: 0, fireRate: 0, armor: 0 });
    playerCoinsRef.current = 280;
    playerScoreRef.current = 0;
    playerHealthRef.current = 100;
    playerShieldRef.current = 25;
    medkitsRef.current = 1;
    grenadesRef.current = 2;
    stimulantsRef.current = 1;
    magAmmoRef.current = {
      rifle: WEAPON_MAG_SIZES.rifle,
      blaster: WEAPON_MAG_SIZES.blaster,
      ak47: WEAPON_MAG_SIZES.ak47,
      acid: WEAPON_MAG_SIZES.acid
    };
    reserveAmmoRef.current = INITIAL_RESERVE_AMMO;
    reloadTimerRef.current = 0;
    reloadRequestedRef.current = false;
    stimActiveTimerRef.current = 0;
    medkitUseTimerRef.current = 0;
    setHudCoins(280);
    setHudScore(0);
    setHudHealth(100);
    setHudShield(25);
    setHudMedkits(1);
    setHudGrenades(2);
    setHudStimulants(1);
    setHudMagAmmo({
      rifle: WEAPON_MAG_SIZES.rifle,
      blaster: WEAPON_MAG_SIZES.blaster,
      ak47: WEAPON_MAG_SIZES.ak47,
      acid: WEAPON_MAG_SIZES.acid
    });
    setHudReserveAmmo(INITIAL_RESERVE_AMMO);
    setReloadProgress(0);
    setAmmoPickupBanner(null);
    setStimTimerHud(0);
    setMedkitProgress(0);
  }, []);
  const handleRespawn = useCallback(() => {
    const maxHp = getMaxHealth(upgradesRef.current.armor);
    respawnRequestedRef.current = true;
    isFiringHeldRef.current = false;
    firePointerIdRef.current = null;
    joyPointerIdRef.current = null;
    joyVecRef.current = { x: 0, y: 0 };
    setJoyKnob({ x: 0, y: 0 });
    playerHealthRef.current = maxHp;
    playerShieldRef.current = 25;
    if (reserveAmmoRef.current < 30) {
      reserveAmmoRef.current = 30;
    }
    reloadTimerRef.current = 0;
    reloadRequestedRef.current = false;
    stimActiveTimerRef.current = 0;
    medkitUseTimerRef.current = 0;
    setHudHealth(maxHp);
    setHudShield(25);
    setHudReserveAmmo(reserveAmmoRef.current);
    setReloadProgress(0);
    setStimTimerHud(0);
    setMedkitProgress(0);
    setIsDead(false);
    setIsPaused(false);
    setIsShopOpen(false);
    setIsSettingsOpen(false);
  }, []);
  const handleTogglePause = useCallback(() => {
    if (document.pointerLockElement === canvasRef.current) {
      document.exitPointerLock?.();
    }
    setIsShopOpen(false);
    setIsSettingsOpen(false);
    setIsPaused((prev) => !prev);
  }, []);
  const handleToggleShop = useCallback(() => {
    if (document.pointerLockElement === canvasRef.current) {
      document.exitPointerLock?.();
    }
    setIsPaused(false);
    setIsSettingsOpen(false);
    setIsShopOpen((prev) => !prev);
  }, []);
  const handleToggleSettings = useCallback(() => {
    if (document.pointerLockElement === canvasRef.current) {
      document.exitPointerLock?.();
    }
    setIsPaused(false);
    setIsShopOpen(false);
    setIsSettingsOpen((prev) => !prev);
  }, []);
  const handleBuyUpgrade = useCallback((key) => {
    const level = upgradesRef.current[key];
    if (level >= MAX_UPGRADE_LEVEL) return;
    const cost = UPGRADE_COSTS[key][level];
    if (playerCoinsRef.current < cost) return;
    playerCoinsRef.current -= cost;
    setHudCoins(playerCoinsRef.current);
    const nextLevel = level + 1;
    setUpgrades((prev) => ({ ...prev, [key]: nextLevel }));
    if (key === "armor") {
      const nextMax = getMaxHealth(nextLevel);
      playerHealthRef.current = Math.min(nextMax, playerHealthRef.current + 35);
      setHudHealth(playerHealthRef.current);
    }
  }, []);
  const handleUnlockAk47 = useCallback(() => {
    if (ak47Unlocked) {
      setWeaponType("ak47");
      return;
    }
    if (playerCoinsRef.current < UPGRADE_COSTS.ak47) return;
    playerCoinsRef.current -= UPGRADE_COSTS.ak47;
    setHudCoins(playerCoinsRef.current);
    setAk47Unlocked(true);
    setWeaponType("ak47");
  }, [ak47Unlocked]);
  const handleUnlockAcid = useCallback(() => {
    if (acidUnlocked) {
      setWeaponType("acid");
      return;
    }
    if (playerCoinsRef.current < UPGRADE_COSTS.acid) return;
    playerCoinsRef.current -= UPGRADE_COSTS.acid;
    setHudCoins(playerCoinsRef.current);
    setAcidUnlocked(true);
    setWeaponType("acid");
  }, [acidUnlocked]);
  const handleBuyMedkits = useCallback((count) => {
    const cost = count === 2 ? UPGRADE_COSTS.medkitDouble : UPGRADE_COSTS.medkitSingle;
    if (playerCoinsRef.current < cost) return;
    if (medkitsRef.current + count > MAX_MEDKIT_STACK) return;
    playerCoinsRef.current -= cost;
    medkitsRef.current += count;
    setHudCoins(playerCoinsRef.current);
    setHudMedkits(medkitsRef.current);
  }, []);
  const handleBuyGrenade = useCallback(() => {
    if (playerCoinsRef.current < UPGRADE_COSTS.grenade) return;
    if (grenadesRef.current >= MAX_GRENADE_STACK) return;
    playerCoinsRef.current -= UPGRADE_COSTS.grenade;
    grenadesRef.current += 1;
    setHudCoins(playerCoinsRef.current);
    setHudGrenades(grenadesRef.current);
  }, []);
  const handleBuyBodyArmor = useCallback(() => {
    if (playerCoinsRef.current < UPGRADE_COSTS.bodyArmor) return;
    if (playerShieldRef.current >= MAX_SHIELD_ARMOR) return;
    playerCoinsRef.current -= UPGRADE_COSTS.bodyArmor;
    playerShieldRef.current = Math.min(MAX_SHIELD_ARMOR, playerShieldRef.current + BODY_ARMOR_GAIN);
    setHudCoins(playerCoinsRef.current);
    setHudShield(playerShieldRef.current);
  }, []);
  const handleBuyStimulant = useCallback(() => {
    if (playerCoinsRef.current < UPGRADE_COSTS.stimulant) return;
    if (stimulantsRef.current >= MAX_STIMULANT_STACK) return;
    playerCoinsRef.current -= UPGRADE_COSTS.stimulant;
    stimulantsRef.current += 1;
    setHudCoins(playerCoinsRef.current);
    setHudStimulants(stimulantsRef.current);
  }, []);
  const handleBuyAmmo = useCallback((packSize) => {
    const cost = packSize === "large" ? UPGRADE_COSTS.ammoLargePack : UPGRADE_COSTS.ammoPack;
    const amount = packSize === "large" ? AMMO_PACK_LARGE : AMMO_PACK_SMALL;
    if (playerCoinsRef.current < cost) return;
    if (reserveAmmoRef.current >= MAX_RESERVE_AMMO) return;
    playerCoinsRef.current -= cost;
    reserveAmmoRef.current = Math.min(MAX_RESERVE_AMMO, reserveAmmoRef.current + amount);
    setHudCoins(playerCoinsRef.current);
    setHudReserveAmmo(reserveAmmoRef.current);
    playAmmoSound("pickup");
  }, [playAmmoSound]);
  useEffect(() => {
    const keys = /* @__PURE__ */ new Set();
    const updateKeyVec = () => {
      let kx = 0;
      let ky = 0;
      if (keys.has("KeyW") || keys.has("ArrowUp")) ky -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) ky += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) kx -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) kx += 1;
      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        joyVecRef.current = { x: kx / len, y: ky / len };
        setJoyKnob({ x: kx / len * 26, y: ky / len * 26 });
      } else if (joyPointerIdRef.current === null) {
        joyVecRef.current = { x: 0, y: 0 };
        setJoyKnob({ x: 0, y: 0 });
      }
    };
    const onKeyDown = (e) => {
      if (e.code === "Escape" || e.code === "KeyP") {
        e.preventDefault();
        if (isDead) return;
        if (document.pointerLockElement === canvasRef.current) {
          document.exitPointerLock?.();
        }
        if (isSettingsOpen) {
          setIsSettingsOpen(false);
          return;
        }
        if (isShopOpen) {
          setIsShopOpen(false);
          return;
        }
        setIsPaused((prev) => !prev);
        return;
      }
      if (e.code === "KeyB") {
        e.preventDefault();
        if (isDead) return;
        if (document.pointerLockElement === canvasRef.current) {
          document.exitPointerLock?.();
        }
        setIsPaused(false);
        setIsSettingsOpen(false);
        setIsShopOpen((prev) => !prev);
        return;
      }
      if (pausedRef.current) return;
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        keys.add(e.code);
        updateKeyVec();
      } else if (e.code === "KeyR") {
        e.preventDefault();
        handleReload();
      } else if (e.code === "KeyH" || e.code === "KeyQ" || e.code === "Digit1") {
        e.preventDefault();
        handleUseMedkit();
      } else if (e.code === "KeyG" || e.code === "Digit2") {
        e.preventDefault();
        handleThrowGrenade();
      } else if (e.code === "KeyE" || e.code === "KeyV" || e.code === "ShiftLeft" || e.code === "Digit3") {
        e.preventDefault();
        handleUseStimulant();
      } else if (e.code === "KeyF") {
        e.preventDefault();
        if (medkitUseTimerRef.current > 0) {
          medkitUseTimerRef.current = 0;
          setMedkitProgress(0);
        }
        fireRequestedRef.current = true;
        isFiringHeldRef.current = true;
      } else if (e.code === "KeyC" || e.code === "AltLeft") {
        if (controlModeRef.current === "pc") {
          e.preventDefault();
          toggleMouseLookRequestedRef.current = true;
        }
      } else if (e.code === "Space") {
        e.preventDefault();
        if (controlModeRef.current === "pc") {
          isJumpHeldRef.current = true;
          handleJump();
        } else {
          if (medkitUseTimerRef.current > 0) {
            medkitUseTimerRef.current = 0;
            setMedkitProgress(0);
          }
          fireRequestedRef.current = true;
          isFiringHeldRef.current = true;
        }
      }
    };
    const onKeyUp = (e) => {
      if (keys.has(e.code)) {
        keys.delete(e.code);
        updateKeyVec();
      } else if (e.code === "Space") {
        isJumpHeldRef.current = false;
        if (controlModeRef.current !== "pc") {
          isFiringHeldRef.current = false;
        }
      } else if (e.code === "KeyF") {
        isFiringHeldRef.current = false;
      }
    };
    const onWindowBlur = () => {
      keys.clear();
      isFiringHeldRef.current = false;
      isJumpHeldRef.current = false;
      if (joyPointerIdRef.current === null) {
        joyVecRef.current = { x: 0, y: 0 };
        setJoyKnob({ x: 0, y: 0 });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [handleJump, handleReload, handleThrowGrenade, handleUseMedkit, handleUseStimulant, isDead, isSettingsOpen, isShopOpen]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(14412542);
    scene.fog = new THREE.FogExp2(14412542, 0.0115);
    let viewportW = canvas.clientWidth || 640;
    let viewportH = canvas.clientHeight || viewportW * 0.5625;
    const camera = new THREE.PerspectiveCamera(fovRef.current, viewportW / viewportH, 0.15, 160);
    camera.rotation.order = "YXZ";
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(viewportW, viewportH, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, PERF_DPR));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const createProceduralTextures = () => {
      const makeCanvasTex = (size, drawFn, repeatX = 1, repeatY = 1, isColor = true) => {
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");
        if (ctx) drawFn(ctx, size);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        return tex;
      };
      const grassMap = makeCanvasTex(
        256,
        (ctx, s) => {
          ctx.fillStyle = "#5e964b";
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 2400; i++) {
            const x = i * 73 % s;
            const y = i * 137 % s;
            const shade = i % 3 === 0 ? "#4d803c" : i % 3 === 1 ? "#6fa85b" : "#7cb866";
            ctx.fillStyle = shade;
            ctx.fillRect(x, y, 2, 5);
          }
        },
        24,
        24,
        true
      );
      const grassBump = makeCanvasTex(
        128,
        (ctx, s) => {
          ctx.fillStyle = "#808080";
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 1400; i++) {
            const x = i * 53 % s;
            const y = i * 97 % s;
            ctx.fillStyle = i % 2 === 0 ? "#a8a8a8" : "#585858";
            ctx.fillRect(x, y, 2, 3);
          }
        },
        24,
        24,
        false
      );
      const pathMap = makeCanvasTex(
        256,
        (ctx, s) => {
          ctx.fillStyle = "#c4b59b";
          ctx.fillRect(0, 0, s, s);
          for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
              const ox = row % 2 * 16;
              const x = (col * 32 + ox) % s;
              const y = row * 32;
              ctx.fillStyle = (row + col) % 2 === 0 ? "#b5a488" : "#cfc1a8";
              ctx.beginPath();
              ctx.roundRect(x + 2, y + 2, 27, 27, 6);
              ctx.fill();
            }
          }
        },
        14,
        14,
        true
      );
      const pathBump = makeCanvasTex(
        256,
        (ctx, s) => {
          ctx.fillStyle = "#404040";
          ctx.fillRect(0, 0, s, s);
          for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
              const ox = row % 2 * 16;
              const x = (col * 32 + ox) % s;
              const y = row * 32;
              ctx.fillStyle = "#d4d4d4";
              ctx.beginPath();
              ctx.roundRect(x + 3, y + 3, 25, 25, 6);
              ctx.fill();
            }
          }
        },
        14,
        14,
        false
      );
      const brickMap = makeCanvasTex(
        256,
        (ctx, s) => {
          ctx.fillStyle = "#a89f96";
          ctx.fillRect(0, 0, s, s);
          const rows = 8;
          const cols = 4;
          const bh = s / rows;
          const bw = s / cols;
          for (let r = 0; r < rows; r++) {
            const offset = r % 2 * (bw * 0.5);
            for (let c = -1; c <= cols; c++) {
              const tones = ["#b85d43", "#c86d51", "#a64e36", "#c26549"];
              ctx.fillStyle = tones[(r * 3 + c + 4) % tones.length];
              ctx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
            }
          }
        },
        2,
        2,
        true
      );
      const brickBump = makeCanvasTex(
        256,
        (ctx, s) => {
          ctx.fillStyle = "#303030";
          ctx.fillRect(0, 0, s, s);
          const rows = 8;
          const cols = 4;
          const bh = s / rows;
          const bw = s / cols;
          for (let r = 0; r < rows; r++) {
            const offset = r % 2 * (bw * 0.5);
            for (let c = -1; c <= cols; c++) {
              ctx.fillStyle = "#dcdcdc";
              ctx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
            }
          }
        },
        2,
        2,
        false
      );
      const plasterMap = makeCanvasTex(
        128,
        (ctx, s) => {
          ctx.fillStyle = "#efe7d8";
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 900; i++) {
            const x = i * 41 % s;
            const y = i * 83 % s;
            ctx.fillStyle = i % 2 === 0 ? "#e4dac8" : "#f7f1e6";
            ctx.fillRect(x, y, 3, 3);
          }
        },
        3,
        3,
        true
      );
      const woodMap = makeCanvasTex(
        128,
        (ctx, s) => {
          ctx.fillStyle = "#9c6234";
          ctx.fillRect(0, 0, s, s);
          for (let y = 0; y < s; y += 16) {
            ctx.fillStyle = "#6e411e";
            ctx.fillRect(0, y, s, 2);
            ctx.fillStyle = "#ad7140";
            ctx.fillRect(0, y + 4, s, 3);
          }
        },
        2,
        2,
        true
      );
      const roofMap = makeCanvasTex(
        128,
        (ctx, s) => {
          ctx.fillStyle = "#9e3829";
          ctx.fillRect(0, 0, s, s);
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const ox = r % 2 * 8;
              ctx.fillStyle = (r + c) % 2 === 0 ? "#8a2e20" : "#b34332";
              ctx.fillRect((c * 16 + ox) % s, r * 16, 14, 14);
            }
          }
        },
        4,
        4,
        true
      );
      return { grassMap, grassBump, pathMap, pathBump, brickMap, brickBump, plasterMap, woodMap, roofMap };
    };
    const procTex = createProceduralTextures();
    const hemiLight = new THREE.HemisphereLight(16777215, 7048814, 1.25);
    scene.add(hemiLight);
    const sunLight = new THREE.DirectionalLight(16776171, 1.75);
    sunLight.position.set(28, 45, 22);
    sunLight.castShadow = false;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 135;
    const dShadow = 54;
    sunLight.shadow.camera.left = -dShadow;
    sunLight.shadow.camera.right = dShadow;
    sunLight.shadow.camera.top = dShadow;
    sunLight.shadow.camera.bottom = -dShadow;
    sunLight.shadow.bias = -5e-4;
    scene.add(sunLight);
    const fillLight = new THREE.DirectionalLight(12573694, 0.55);
    fillLight.position.set(-24, 18, -20);
    scene.add(fillLight);
    const matGround = new THREE.MeshStandardMaterial({ color: 8172393, roughness: 0.95, metalness: 0 });
    const matPath = new THREE.MeshStandardMaterial({ color: 14076856, roughness: 0.95, metalness: 0 });
    const matWallCream = new THREE.MeshStandardMaterial({ color: 16052198, roughness: 0.9, metalness: 0 });
    const matWallBrick = new THREE.MeshStandardMaterial({ color: 13204323, roughness: 0.92, metalness: 0 });
    const matWallBlue = new THREE.MeshStandardMaterial({ color: 9680326, roughness: 0.9, metalness: 0 });
    const matRoofRed = new THREE.MeshStandardMaterial({ color: 12077625, roughness: 0.88, metalness: 0 });
    const matRoofSlate = new THREE.MeshStandardMaterial({ color: 4674921, roughness: 0.88, metalness: 0 });
    const matWindow = new THREE.MeshStandardMaterial({ color: 3718648, roughness: 0.4, metalness: 0.1 });
    const matDoor = new THREE.MeshStandardMaterial({ color: 7877903, roughness: 0.9, metalness: 0 });
    const matTrunk = new THREE.MeshStandardMaterial({ color: 7162941, roughness: 0.95, metalness: 0 });
    const matPineDark = new THREE.MeshStandardMaterial({ color: 2976335, roughness: 0.92, metalness: 0 });
    const matPineMid = new THREE.MeshStandardMaterial({ color: 4231532, roughness: 0.92, metalness: 0 });
    const matRock = new THREE.MeshStandardMaterial({ color: 9741240, roughness: 0.95, metalness: 0 });
    const matCrate = new THREE.MeshStandardMaterial({ color: 11828036, roughness: 0.9, metalness: 0 });
    let appliedRenderKey = "";
    const applyGraphicsSettings = () => {
      const mode = graphicsModeRef.current;
      const pxBlock = pixelResolutionRef.current;
      const rCfg = realisticSettingsRef.current;
      const key = `${mode}:${pxBlock}:${viewportW}x${viewportH}:${rCfg.fogDensity}:${rCfg.specularBloom}:${rCfg.shadowQuality}:${rCfg.drawDistance}`;
      if (key === appliedRenderKey) return;
      appliedRenderKey = key;
      const isRealistic = mode === "realistic";
      const targetFar = isRealistic ? rCfg.drawDistance : 160;
      if (Math.abs(camera.far - targetFar) > 0.5) {
        camera.far = targetFar;
        camera.updateProjectionMatrix();
      }
      const fogExp = isRealistic ? 2e-3 + rCfg.fogDensity / 100 * 0.022 : 0.0115;
      scene.fog = new THREE.FogExp2(isRealistic ? 13624572 : 14412542, fogExp);
      scene.background = new THREE.Color(isRealistic ? 13624572 : 14412542);
      const shadowRes = rCfg.shadowQuality === "high" ? 2048 : rCfg.shadowQuality === "medium" ? 1024 : 512;
      if (sunLight.shadow.mapSize.width !== shadowRes) {
        sunLight.shadow.mapSize.width = shadowRes;
        sunLight.shadow.mapSize.height = shadowRes;
        sunLight.shadow.map?.dispose();
        sunLight.shadow.map = null;
      }
      const specFactor = rCfg.specularBloom / 100;
      renderer.shadowMap.enabled = isRealistic;
      renderer.shadowMap.needsUpdate = true;
      renderer.toneMapping = isRealistic ? THREE.ACESFilmicToneMapping : THREE.LinearToneMapping;
      renderer.toneMappingExposure = isRealistic ? 0.96 + specFactor * 0.28 : 1;
      sunLight.castShadow = isRealistic;
      sunLight.intensity = isRealistic ? 1.85 + specFactor * 0.65 : 1.75;
      hemiLight.intensity = isRealistic ? 0.85 + specFactor * 0.22 : 1.25;
      matGround.map = isRealistic ? procTex.grassMap : null;
      matGround.bumpMap = isRealistic ? procTex.grassBump : null;
      matGround.bumpScale = isRealistic ? 0.09 : 0;
      matGround.roughness = isRealistic ? Math.max(0.55, 0.92 - specFactor * 0.3) : 0.95;
      matGround.color.setHex(isRealistic ? 16777215 : 8172393);
      matGround.needsUpdate = true;
      matPath.map = isRealistic ? procTex.pathMap : null;
      matPath.bumpMap = isRealistic ? procTex.pathBump : null;
      matPath.bumpScale = isRealistic ? 0.07 : 0;
      matPath.roughness = isRealistic ? Math.max(0.42, 0.88 - specFactor * 0.38) : 0.95;
      matPath.color.setHex(isRealistic ? 16777215 : 14076856);
      matPath.needsUpdate = true;
      matWallBrick.map = isRealistic ? procTex.brickMap : null;
      matWallBrick.bumpMap = isRealistic ? procTex.brickBump : null;
      matWallBrick.bumpScale = isRealistic ? 0.08 : 0;
      matWallBrick.color.setHex(isRealistic ? 16777215 : 13204323);
      matWallBrick.needsUpdate = true;
      matWallCream.map = isRealistic ? procTex.plasterMap : null;
      matWallCream.bumpMap = isRealistic ? procTex.plasterMap : null;
      matWallCream.bumpScale = isRealistic ? 0.035 : 0;
      matWallCream.color.setHex(isRealistic ? 16777215 : 16052198);
      matWallCream.needsUpdate = true;
      matWallBlue.map = isRealistic ? procTex.plasterMap : null;
      matWallBlue.color.setHex(isRealistic ? 9418185 : 9680326);
      matWallBlue.needsUpdate = true;
      matRoofRed.map = isRealistic ? procTex.roofMap : null;
      matRoofRed.bumpMap = isRealistic ? procTex.roofMap : null;
      matRoofRed.bumpScale = isRealistic ? 0.055 : 0;
      matRoofRed.roughness = isRealistic ? Math.max(0.35, 0.85 - specFactor * 0.42) : 0.88;
      matRoofRed.color.setHex(isRealistic ? 16777215 : 12077625);
      matRoofRed.needsUpdate = true;
      matRoofSlate.map = isRealistic ? procTex.roofMap : null;
      matRoofSlate.roughness = isRealistic ? Math.max(0.3, 0.82 - specFactor * 0.45) : 0.88;
      matRoofSlate.color.setHex(isRealistic ? 6583435 : 4674921);
      matRoofSlate.needsUpdate = true;
      matCrate.map = isRealistic ? procTex.woodMap : null;
      matCrate.bumpMap = isRealistic ? procTex.woodMap : null;
      matCrate.bumpScale = isRealistic ? 0.055 : 0;
      matCrate.color.setHex(isRealistic ? 16777215 : 11828036);
      matCrate.needsUpdate = true;
      matDoor.map = isRealistic ? procTex.woodMap : null;
      matDoor.needsUpdate = true;
      matTrunk.map = isRealistic ? procTex.woodMap : null;
      matTrunk.needsUpdate = true;
      matWindow.roughness = isRealistic ? Math.max(0.05, 0.25 - specFactor * 0.2) : 0.4;
      matWindow.metalness = isRealistic ? 0.35 + specFactor * 0.55 : 0.1;
      matWindow.emissive.setHex(isRealistic && specFactor > 0.2 ? 3718648 : 0);
      matWindow.emissiveIntensity = isRealistic ? specFactor * 0.32 : 0;
      matWindow.needsUpdate = true;
      matGunSteel.roughness = isRealistic ? Math.max(0.22, 0.65 - specFactor * 0.38) : 0.65;
      matGunSteel.metalness = isRealistic ? 0.35 + specFactor * 0.5 : 0.25;
      matGunSteel.needsUpdate = true;
      scene.traverse((obj) => {
        if (obj.isMesh) {
          const m = obj;
          if (m.parent === weaponGroup || m.parent?.parent === weaponGroup) return;
          if (m.userData.noShadow) return;
          m.castShadow = isRealistic && m.geometry.type !== "PlaneGeometry" && m.geometry.type !== "CircleGeometry";
          m.receiveShadow = isRealistic;
        }
      });
      if (mode === "pixel") {
        const lowW = Math.max(80, Math.round(viewportW / pxBlock));
        const lowH = Math.max(45, Math.round(viewportH / pxBlock));
        renderer.setPixelRatio(1);
        renderer.setSize(lowW, lowH, false);
      } else {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, PERF_DPR));
        renderer.setSize(viewportW, viewportH, false);
      }
    };
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        viewportW = Math.max(1, Math.round(entry.contentRect.width));
        viewportH = Math.max(1, Math.round(entry.contentRect.height));
        camera.aspect = viewportW / viewportH;
        camera.updateProjectionMatrix();
        appliedRenderKey = "";
        applyGraphicsSettings();
      }
    });
    ro.observe(canvas);
    const WORLD_HALF = 54;
    const colliders = [];
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_HALF * 2.4, WORLD_HALF * 2.4), matGround);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(5.5, WORLD_HALF * 2), matPath);
    roadNS.rotation.x = -Math.PI / 2;
    roadNS.position.y = 0.02;
    scene.add(roadNS);
    const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_HALF * 2, 5.5), matPath);
    roadEW.rotation.x = -Math.PI / 2;
    roadEW.position.y = 0.02;
    scene.add(roadEW);
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(7.5, 24), matPath);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.025;
    scene.add(plaza);
    const ammoSpawnSpots = [];
    const buildHouse = (x, z, w, d, h, wallMat, roofMat, rotY = 0) => {
      const houseGroup = new THREE.Group();
      houseGroup.position.set(x, 0, z);
      houseGroup.rotation.y = rotY;
      const wallThick = 0.36;
      const doorWidth = 1.75;
      const doorHeight = 2.45;
      const floorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w - wallThick * 0.5, 0.08, d - wallThick * 0.5),
        matDoor
      );
      floorMesh.position.y = 0.04;
      houseGroup.add(floorMesh);
      const ceilingMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.1, 0.12, d - 0.1),
        matWallCream
      );
      ceilingMesh.position.y = h - 0.06;
      houseGroup.add(ceilingMesh);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallThick), wallMat);
      backWall.position.set(0, h / 2, -d / 2 + wallThick / 2);
      houseGroup.add(backWall);
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, d - wallThick * 2), wallMat);
      leftWall.position.set(-w / 2 + wallThick / 2, h / 2, 0);
      houseGroup.add(leftWall);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, d - wallThick * 2), wallMat);
      rightWall.position.set(w / 2 - wallThick / 2, h / 2, 0);
      houseGroup.add(rightWall);
      const sideSegW = (w - doorWidth) / 2;
      const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, h, wallThick), wallMat);
      frontLeftWall.position.set(-doorWidth / 2 - sideSegW / 2, h / 2, d / 2 - wallThick / 2);
      houseGroup.add(frontLeftWall);
      const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, h, wallThick), wallMat);
      frontRightWall.position.set(doorWidth / 2 + sideSegW / 2, h / 2, d / 2 - wallThick / 2);
      houseGroup.add(frontRightWall);
      const lintelH = Math.max(0.3, h - doorHeight);
      const frontLintel = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, lintelH, wallThick), wallMat);
      frontLintel.position.set(0, doorHeight + lintelH / 2, d / 2 - wallThick / 2);
      houseGroup.add(frontLintel);
      const jambGeo = new THREE.BoxGeometry(0.12, doorHeight, wallThick + 0.08);
      const leftJamb = new THREE.Mesh(jambGeo, matDoor);
      leftJamb.position.set(-doorWidth / 2, doorHeight / 2, d / 2 - wallThick / 2);
      houseGroup.add(leftJamb);
      const rightJamb = new THREE.Mesh(jambGeo, matDoor);
      rightJamb.position.set(doorWidth / 2, doorHeight / 2, d / 2 - wallThick / 2);
      houseGroup.add(rightJamb);
      const topJamb = new THREE.Mesh(new THREE.BoxGeometry(doorWidth + 0.24, 0.12, wallThick + 0.08), matDoor);
      topJamb.position.set(0, doorHeight, d / 2 - wallThick / 2);
      houseGroup.add(topJamb);
      const roofRadius = Math.hypot(w, d) * 0.54;
      const roofH = h * 0.62;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(roofRadius, roofH, 4), roofMat);
      roof.position.y = h + roofH / 2 - 0.05;
      roof.rotation.y = Math.PI / 4;
      houseGroup.add(roof);
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, roofH * 0.85, 0.65), matWallBrick);
      chimney.position.set(w * 0.25, h + roofH * 0.55, -d * 0.2);
      houseGroup.add(chimney);
      const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.7), matCrate);
      tableMesh.position.set(-w * 0.26, 0.35, -d * 0.26);
      houseGroup.add(tableMesh);
      const winGeo = new THREE.BoxGeometry(0.95, 0.95, wallThick + 0.08);
      const winL = new THREE.Mesh(winGeo, matWindow);
      winL.position.set(-doorWidth / 2 - sideSegW / 2, h * 0.56, d / 2 - wallThick / 2);
      houseGroup.add(winL);
      const winR = new THREE.Mesh(winGeo, matWindow);
      winR.position.set(doorWidth / 2 + sideSegW / 2, h * 0.56, d / 2 - wallThick / 2);
      houseGroup.add(winR);
      scene.add(houseGroup);
      const cosR = Math.round(Math.cos(rotY));
      const sinR = Math.round(Math.sin(rotY));
      const addLocalWallCollider = (lx, lz, lw, ld) => {
        const wx = x + lx * cosR + lz * sinR;
        const wz = z - lx * sinR + lz * cosR;
        const worldW = Math.abs(cosR) === 1 ? lw : ld;
        const worldD = Math.abs(cosR) === 1 ? ld : lw;
        const pad = 0.14;
        colliders.push({
          minX: wx - worldW / 2 - pad,
          maxX: wx + worldW / 2 + pad,
          minZ: wz - worldD / 2 - pad,
          maxZ: wz + worldD / 2 + pad
        });
      };
      addLocalWallCollider(0, -d / 2 + wallThick / 2, w, wallThick);
      addLocalWallCollider(-w / 2 + wallThick / 2, 0, wallThick, d);
      addLocalWallCollider(w / 2 - wallThick / 2, 0, wallThick, d);
      addLocalWallCollider(-doorWidth / 2 - sideSegW / 2, d / 2 - wallThick / 2, sideSegW, wallThick);
      addLocalWallCollider(doorWidth / 2 + sideSegW / 2, d / 2 - wallThick / 2, sideSegW, wallThick);
      const localAmmoOffsets = [
        [w * 0.24, -d * 0.22, 30],
        [-w * 0.22, 0.15, 24]
      ];
      for (const [ax, az, amt] of localAmmoOffsets) {
        const worldAmmoX = x + ax * cosR + az * sinR;
        const worldAmmoZ = z - ax * sinR + az * cosR;
        ammoSpawnSpots.push({ x: worldAmmoX, z: worldAmmoZ, amount: amt });
      }
    };
    buildHouse(-14, -14, 6.5, 5.5, 3.6, matWallCream, matRoofRed, 0);
    buildHouse(15, -13, 6, 6, 3.8, matWallBrick, matRoofSlate, -Math.PI / 2);
    buildHouse(-15, 15, 7, 5.2, 3.5, matWallBlue, matRoofSlate, Math.PI);
    buildHouse(14, 16, 6.2, 5.6, 3.7, matWallCream, matRoofRed, Math.PI / 2);
    buildHouse(-30, -6, 5.8, 5.4, 3.4, matWallBrick, matRoofRed, Math.PI / 2);
    buildHouse(31, 6, 6.4, 5.2, 3.6, matWallBlue, matRoofSlate, -Math.PI / 2);
    buildHouse(6, -32, 6, 5.5, 3.5, matWallCream, matRoofSlate, 0);
    buildHouse(-7, 33, 6.6, 5.4, 3.6, matWallBrick, matRoofRed, Math.PI);
    const matAmmoBoxOlive = new THREE.MeshStandardMaterial({
      color: 4153874,
      roughness: 0.72,
      metalness: 0.15
    });
    const matAmmoBoxGold = new THREE.MeshStandardMaterial({
      color: 16096779,
      roughness: 0.45,
      metalness: 0.35
    });
    const matAmmoGlowRing = new THREE.MeshBasicMaterial({
      color: 16498468,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    });
    const ammoPickups = ammoSpawnSpots.map((spot, idx) => {
      const group = new THREE.Group();
      group.position.set(spot.x, 0.32, spot.z);
      const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.38), matAmmoBoxOlive);
      group.add(boxMesh);
      const lidStrap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.12), matAmmoBoxGold);
      lidStrap.position.y = 0.06;
      group.add(lidStrap);
      const bulletTip1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6), matAmmoBoxGold);
      bulletTip1.position.set(-0.1, 0.22, 0);
      group.add(bulletTip1);
      const bulletTip2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6), matAmmoBoxGold);
      bulletTip2.position.set(0.1, 0.22, 0);
      group.add(bulletTip2);
      const glowRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 18), matAmmoGlowRing);
      glowRing.rotation.x = -Math.PI / 2;
      glowRing.position.y = -0.22;
      glowRing.userData.noShadow = true;
      group.add(glowRing);
      scene.add(group);
      return {
        id: idx,
        group,
        x: spot.x,
        z: spot.z,
        amount: spot.amount,
        collected: false,
        respawnTimer: 0
      };
    });
    const buildTree = (x, z, scale = 1) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      const trunkH = 2.2 * scale;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, trunkH, 7),
        matTrunk
      );
      trunk.position.y = trunkH / 2;
      tree.add(trunk);
      const tier1 = new THREE.Mesh(new THREE.ConeGeometry(1.9 * scale, 2.8 * scale, 8), matPineDark);
      tier1.position.y = trunkH + 1 * scale;
      tree.add(tier1);
      const tier2 = new THREE.Mesh(new THREE.ConeGeometry(1.45 * scale, 2.4 * scale, 8), matPineMid);
      tier2.position.y = trunkH + 2.4 * scale;
      tree.add(tier2);
      const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.95 * scale, 1.9 * scale, 8), matPineDark);
      tier3.position.y = trunkH + 3.6 * scale;
      tree.add(tier3);
      scene.add(tree);
      colliders.push({
        minX: x - 0.65 * scale,
        maxX: x + 0.65 * scale,
        minZ: z - 0.65 * scale,
        maxZ: z + 0.65 * scale
      });
    };
    const treeCoords = [
      [-9, -24, 1.15],
      [-21, -23, 1.25],
      [-25, -14, 1],
      [-24, 6, 1.2],
      [-23, 24, 1.1],
      [-12, 26, 0.95],
      [9, -23, 1.2],
      [23, -22, 1.1],
      [25, -7, 1.25],
      [24, 15, 1.05],
      [22, 26, 1.2],
      [11, 25, 1],
      [-36, -24, 1.3],
      [-38, -14, 1.15],
      [-37, 12, 1.25],
      [-35, 25, 1.1],
      [-24, 37, 1.2],
      [0, 39, 1.15],
      [21, 38, 1.25],
      [36, 24, 1.2],
      [38, -8, 1.3],
      [36, -25, 1.15],
      [22, -38, 1.2],
      [-8, -38, 1.1],
      [-25, -36, 1.25],
      [-6, -8, 0.9],
      [8, 7, 0.92]
    ];
    for (const [tx, tz, sc] of treeCoords) {
      buildTree(tx, tz, sc);
    }
    const coverSpecs = [
      [-4.5, 5.5, "crate"],
      [5.5, -5, "crate"],
      [-10.5, 4, "rock"],
      [10, -4.5, "crate"],
      [4.5, 12, "rock"],
      [-5, -13, "crate"],
      [18.5, 2.5, "rock"],
      [-19, -2.5, "crate"]
    ];
    for (const [cx, cz, kind] of coverSpecs) {
      if (kind === "crate") {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), matCrate);
        crate.position.set(cx, 0.65, cz);
        scene.add(crate);
        colliders.push({ minX: cx - 0.9, maxX: cx + 0.9, minZ: cz - 0.9, maxZ: cz + 0.9 });
      } else {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), matRock);
        rock.position.set(cx, 0.75, cz);
        rock.scale.set(1.2, 0.85, 1);
        scene.add(rock);
        colliders.push({ minX: cx - 1, maxX: cx + 1, minZ: cz - 1, maxZ: cz + 1 });
      }
    }
    const matFence = new THREE.MeshStandardMaterial({ color: 9268835, roughness: 0.95, metalness: 0 });
    for (let p = -WORLD_HALF; p <= WORLD_HALF; p += 6) {
      const coords = [
        [p, -WORLD_HALF],
        [p, WORLD_HALF],
        [-WORLD_HALF, p],
        [WORLD_HALF, p]
      ];
      for (const [fx, fz] of coords) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 0.45), matFence);
        post.position.set(fx, 0.9, fz);
        scene.add(post);
      }
    }
    const weaponGroup = new THREE.Group();
    const matGunDark = new THREE.MeshStandardMaterial({ color: 1976635, roughness: 0.75, metalness: 0.1 });
    const matGunSteel = new THREE.MeshStandardMaterial({ color: 3359061, roughness: 0.65, metalness: 0.25 });
    const matGunAccent = new THREE.MeshStandardMaterial({ color: 16347926, roughness: 0.7, metalness: 0.05 });
    const matGunBlaster = new THREE.MeshStandardMaterial({ color: 165063, roughness: 0.65, metalness: 0.1 });
    const matAkWood = new THREE.MeshStandardMaterial({ color: 10112550, roughness: 0.85, metalness: 0.02 });
    const matAkBakelite = new THREE.MeshStandardMaterial({ color: 11817737, roughness: 0.78, metalness: 0.05 });
    const standardWeaponModel = new THREE.Group();
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.52), matGunDark);
    receiver.position.set(0, 0, -0.18);
    standardWeaponModel.add(receiver);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.36, 10), matGunDark);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03, -0.54);
    standardWeaponModel.add(barrel);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.04, 0.34), matGunAccent);
    stripe.position.set(0, 0.025, -0.2);
    standardWeaponModel.add(stripe);
    weaponGroup.add(standardWeaponModel);
    const ak47WeaponModel = new THREE.Group();
    ak47WeaponModel.visible = false;
    const akStock = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.28), matAkWood);
    akStock.position.set(0, -0.03, 0.14);
    akStock.rotation.x = -0.1;
    ak47WeaponModel.add(akStock);
    const akReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.42), matGunSteel);
    akReceiver.position.set(0, 5e-3, -0.16);
    ak47WeaponModel.add(akReceiver);
    const akHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.105, 0.26), matAkWood);
    akHandguard.position.set(0, 5e-3, -0.46);
    ak47WeaponModel.add(akHandguard);
    const akMagUpper = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.18, 0.11), matAkBakelite);
    akMagUpper.position.set(0, -0.12, -0.24);
    akMagUpper.rotation.x = 0.24;
    ak47WeaponModel.add(akMagUpper);
    const akMagLower = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.17, 0.105), matAkBakelite);
    akMagLower.position.set(0, -0.25, -0.29);
    akMagLower.rotation.x = 0.46;
    ak47WeaponModel.add(akMagLower);
    const akGasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 10), matGunSteel);
    akGasTube.rotation.x = Math.PI / 2;
    akGasTube.position.set(0, 0.068, -0.48);
    ak47WeaponModel.add(akGasTube);
    const akBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.42, 10), matGunDark);
    akBarrel.rotation.x = Math.PI / 2;
    akBarrel.position.set(0, 0.03, -0.68);
    ak47WeaponModel.add(akBarrel);
    const akFrontSight = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.055, 0.025), matGunDark);
    akFrontSight.position.set(0, 0.068, -0.82);
    ak47WeaponModel.add(akFrontSight);
    weaponGroup.add(ak47WeaponModel);
    const acidWeaponModel = new THREE.Group();
    acidWeaponModel.visible = false;
    const matAcidTankGlass = new THREE.MeshStandardMaterial({
      color: 2278750,
      emissive: 1483594,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.1
    });
    const matAcidHazard = new THREE.MeshStandardMaterial({
      color: 16436245,
      roughness: 0.55,
      metalness: 0.15
    });
    const acidBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.48), matGunDark);
    acidBody.position.set(0, -0.01, -0.22);
    acidWeaponModel.add(acidBody);
    const acidCanister = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 12), matAcidTankGlass);
    acidCanister.rotation.x = Math.PI / 2;
    acidCanister.position.set(-0.045, 0.065, -0.24);
    acidWeaponModel.add(acidCanister);
    const acidCapFront = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), matAcidHazard);
    acidCapFront.rotation.x = Math.PI / 2;
    acidCapFront.position.set(-0.045, 0.065, -0.42);
    acidWeaponModel.add(acidCapFront);
    const acidCapRear = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), matAcidHazard);
    acidCapRear.rotation.x = Math.PI / 2;
    acidCapRear.position.set(-0.045, 0.065, -0.06);
    acidWeaponModel.add(acidCapRear);
    const acidPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 10), matGunSteel);
    acidPipe.rotation.x = Math.PI / 2;
    acidPipe.position.set(0, 0.02, -0.58);
    acidWeaponModel.add(acidPipe);
    const acidNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.03, 0.11, 10), matAcidHazard);
    acidNozzle.rotation.x = Math.PI / 2;
    acidNozzle.position.set(0, 0.02, -0.78);
    acidWeaponModel.add(acidNozzle);
    weaponGroup.add(acidWeaponModel);
    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshBasicMaterial({ color: 16707722 })
    );
    muzzleFlash.position.set(0, 0.03, -0.88);
    muzzleFlash.visible = false;
    weaponGroup.add(muzzleFlash);
    const muzzlePointLight = new THREE.PointLight(16758531, 0, 14, 1.6);
    muzzlePointLight.position.set(0, 0.06, -0.95);
    weaponGroup.add(muzzlePointLight);
    weaponGroup.position.set(0.28, -0.24, -0.35);
    camera.add(weaponGroup);
    scene.add(camera);
    const tracerMat = new THREE.LineBasicMaterial({ color: 16096779 });
    const tracerGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -1)
    ]);
    const tracerLine = new THREE.Line(tracerGeo, tracerMat);
    tracerLine.visible = false;
    scene.add(tracerLine);
    const enemySpawnSpecs = [
      [0, -18, "scout"],
      [-18, -8, "scout"],
      [19, -6, "scout"],
      [-11, 10, "scout"],
      [11, 11, "scout"],
      [-28, 18, "scout"],
      // Armored Fighters (heavy steel plate, shoulder pauldrons, high HP)
      [27, -18, "armored"],
      [-24, -22, "armored"],
      [22, 22, "armored"],
      // Heavy Arena Bosses (oversized crimson-gold juggernauts with crown horns)
      [0, 31, "boss"],
      [0, -34, "boss"]
    ];
    const enemies = enemySpawnSpecs.map(([ex, ez, etype], idx) => {
      const group = new THREE.Group();
      group.position.set(ex, 0, ez);
      const isBoss = etype === "boss";
      const isArmored = etype === "armored";
      const scale = isBoss ? 1.55 : isArmored ? 1.18 : 1;
      const baseColor = isBoss ? 7153881 : isArmored ? 3359061 : 14753096;
      const bodyMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: isArmored ? 0.55 : 0.85,
        metalness: isArmored ? 0.35 : 0.05
      });
      const headMat = new THREE.MeshStandardMaterial({
        color: isBoss ? 16498468 : isArmored ? 6583435 : 16639626,
        roughness: isArmored ? 0.5 : 0.85,
        metalness: isArmored ? 0.3 : 0
      });
      const visorMat = new THREE.MeshStandardMaterial({
        color: isBoss ? 15680580 : isArmored ? 3718648 : 988970,
        roughness: 0.35,
        metalness: 0.1
      });
      const bodyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95 * scale, 1.35 * scale, 0.65 * scale),
        bodyMat
      );
      bodyMesh.position.y = 1.05 * scale;
      group.add(bodyMesh);
      const headMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.62 * scale, 0.62 * scale, 0.62 * scale),
        headMat
      );
      headMesh.position.y = 2.08 * scale;
      group.add(headMesh);
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.52 * scale, 0.18 * scale, 0.08 * scale),
        visorMat
      );
      visor.position.set(0, 2.1 * scale, 0.32 * scale);
      group.add(visor);
      if (isArmored || isBoss) {
        const chestPlateMat = new THREE.MeshStandardMaterial({
          color: isBoss ? 16096779 : 9741240,
          roughness: 0.45,
          metalness: 0.4
        });
        const chestPlate = new THREE.Mesh(
          new THREE.BoxGeometry(1.04 * scale, 0.78 * scale, 0.74 * scale),
          chestPlateMat
        );
        chestPlate.position.set(0, 1.2 * scale, 0);
        group.add(chestPlate);
        const pauldronGeo = new THREE.BoxGeometry(0.42 * scale, 0.42 * scale, 0.52 * scale);
        const leftPauldron = new THREE.Mesh(pauldronGeo, chestPlateMat);
        leftPauldron.position.set(-0.7 * scale, 1.65 * scale, 0);
        group.add(leftPauldron);
        const rightPauldron = new THREE.Mesh(pauldronGeo, chestPlateMat);
        rightPauldron.position.set(0.7 * scale, 1.65 * scale, 0);
        group.add(rightPauldron);
      }
      if (isBoss) {
        const hornMat = new THREE.MeshStandardMaterial({
          color: 16638023,
          roughness: 0.4,
          metalness: 0.35
        });
        const hornGeo = new THREE.ConeGeometry(0.14 * scale, 0.55 * scale, 6);
        const leftHorn = new THREE.Mesh(hornGeo, hornMat);
        leftHorn.position.set(-0.28 * scale, 2.52 * scale, 0);
        leftHorn.rotation.z = 0.32;
        group.add(leftHorn);
        const rightHorn = new THREE.Mesh(hornGeo, hornMat);
        rightHorn.position.set(0.28 * scale, 2.52 * scale, 0);
        rightHorn.rotation.z = -0.32;
        group.add(rightHorn);
      }
      const armGeo = new THREE.BoxGeometry(0.28 * scale, 1.05 * scale, 0.28 * scale);
      const leftArm = new THREE.Mesh(armGeo, bodyMat);
      leftArm.position.set(-0.66 * scale, 1.08 * scale, 0);
      group.add(leftArm);
      const rightArm = new THREE.Mesh(armGeo, bodyMat);
      rightArm.position.set(0.66 * scale, 1.08 * scale, 0);
      group.add(rightArm);
      const ringColor = isBoss ? 16498468 : isArmored ? 3718648 : 16007006;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.28 * scale, 0.42 * scale, 16),
        new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 2.65 * scale;
      group.add(ring);
      scene.add(group);
      const maxHp = isBoss ? 14 : isArmored ? 5.5 : 2;
      const speed = isBoss ? 2.1 : isArmored ? 2.3 : 2.8;
      const damage = isBoss ? 22 : isArmored ? 14 : 9;
      const scoreReward = isBoss ? 500 : isArmored ? 220 : 100;
      const coinReward = isBoss ? 240 : isArmored ? 115 : 65;
      return {
        id: idx,
        type: etype,
        group,
        bodyMesh,
        headMesh,
        leftArm,
        rightArm,
        x: ex,
        z: ez,
        hp: maxHp,
        maxHp,
        baseColor,
        speed,
        damage,
        scoreReward,
        coinReward,
        alive: true,
        hitFlash: 0,
        acidTimer: 0,
        acidTickTimer: 0,
        respawnTimer: 0,
        patrolAngle: idx * Math.PI / 4,
        homeX: ex,
        homeZ: ez,
        attackCooldown: 1.5 + idx * 0.25
      };
    });
    const MAX_ACID_PROJECTILES = 56;
    const MAX_ACID_PUDDLES = 22;
    const MAX_ACID_SPLASHES = 64;
    const MAX_GRENADES = 8;
    const MAX_EXPLOSIONS = 6;
    const MAX_BULLET_HOLES = 36;
    const MAX_SMOKE_PARTICLES = 40;
    const MAX_SPARK_PARTICLES = 56;
    const MAX_DEATH_PARTICLES = 96;
    const acidDropGeo = new THREE.SphereGeometry(0.085, 6, 6);
    const acidSplashGeo = new THREE.DodecahedronGeometry(0.065, 0);
    const acidPuddleGeo = new THREE.CircleGeometry(1, 14);
    const matAcidDrop = new THREE.MeshBasicMaterial({
      color: 4906624,
      transparent: true,
      opacity: 0.94
    });
    const matAcidSplash = new THREE.MeshBasicMaterial({
      color: 8843180,
      transparent: true,
      opacity: 0.9
    });
    const matAcidPuddle = new THREE.MeshBasicMaterial({
      color: 2278750,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    const acidProjectilePool = Array.from({ length: MAX_ACID_PROJECTILES }, () => {
      const mesh = new THREE.Mesh(acidDropGeo, matAcidDrop);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return { mesh, active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, damage: 0 };
    });
    const acidPuddlePool = Array.from({ length: MAX_ACID_PUDDLES }, () => {
      const mesh = new THREE.Mesh(acidPuddleGeo, matAcidPuddle);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      mesh.rotation.x = -Math.PI / 2;
      scene.add(mesh);
      return { mesh, active: false, x: 0, z: 0, radius: 1, timer: 0, maxTime: 6.5, dps: 1 };
    });
    let acidPuddleCursor = 0;
    const acidSplashPool = Array.from({ length: MAX_ACID_SPLASHES }, () => {
      const mesh = new THREE.Mesh(acidSplashGeo, matAcidSplash);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return { mesh, active: false, vx: 0, vy: 0, vz: 0, timer: 0, maxTime: 0.6, baseScale: 1 };
    });
    let acidSplashCursor = 0;
    const spawnAcidSplash = (ox, oy, oz, count = 5) => {
      for (let i = 0; i < count; i++) {
        const slot = acidSplashPool[acidSplashCursor];
        acidSplashCursor = (acidSplashCursor + 1) % MAX_ACID_SPLASHES;
        const sc = 0.65 + Math.random() * 0.85;
        slot.active = true;
        slot.mesh.visible = true;
        slot.mesh.scale.setScalar(sc);
        slot.mesh.position.set(ox, oy, oz);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.6;
        slot.vx = Math.cos(angle) * speed;
        slot.vy = 1.8 + Math.random() * 3.2;
        slot.vz = Math.sin(angle) * speed;
        slot.timer = 0.32 + Math.random() * 0.22;
        slot.maxTime = slot.timer;
        slot.baseScale = sc;
      }
    };
    const spawnAcidPuddle = (px, pz, dps) => {
      for (let i = 0; i < MAX_ACID_PUDDLES; i++) {
        const pud = acidPuddlePool[i];
        if (!pud.active) continue;
        const d = Math.hypot(pud.x - px, pud.z - pz);
        if (d < 1.35) {
          pud.radius = Math.min(2.35, pud.radius + 0.18);
          pud.timer = Math.min(8.5, pud.timer + 1.8);
          pud.maxTime = Math.max(pud.maxTime, pud.timer);
          pud.dps = Math.max(pud.dps, dps);
          pud.mesh.scale.setScalar(pud.radius);
          return;
        }
      }
      const slot = acidPuddlePool[acidPuddleCursor];
      acidPuddleCursor = (acidPuddleCursor + 1) % MAX_ACID_PUDDLES;
      const radius = 0.95 + Math.random() * 0.35;
      slot.active = true;
      slot.x = px;
      slot.z = pz;
      slot.radius = radius;
      slot.timer = 6.5;
      slot.maxTime = 6.5;
      slot.dps = dps;
      slot.mesh.visible = true;
      slot.mesh.position.set(px, 0.032, pz);
      slot.mesh.scale.setScalar(radius);
    };
    const bloodDropletGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const bloodPoolGeo = new THREE.CircleGeometry(0.18, 8);
    const fireworkStarGeo = new THREE.OctahedronGeometry(0.11, 0);
    const electricArcGeo = new THREE.BoxGeometry(0.05, 0.05, 0.24);
    const pixelVoxelGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const sharedDeathMaterials = {
      blood: [10033947, 14427686, 8330525, 12131356].map(
        (c) => new THREE.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1
        })
      ),
      fireworks: [16007006, 16498468, 3718648, 11032055, 3462041, 16347926].map(
        (c) => new THREE.MeshBasicMaterial({ color: c })
      ),
      sparks: [3718648, 8246268, 16707722, 16777215, 959977].map(
        (c) => new THREE.MeshBasicMaterial({ color: c })
      ),
      pixel: [14753096, 16498468, 16281969, 16707722, 9741240].map(
        (c) => new THREE.MeshBasicMaterial({ color: c })
      )
    };
    const deathParticlePool = Array.from({ length: MAX_DEATH_PARTICLES }, () => {
      const mesh = new THREE.Mesh(bloodDropletGeo, sharedDeathMaterials.blood[0]);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return {
        mesh,
        active: false,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        gravity: 0,
        bounce: 0,
        timer: 0,
        maxTime: 1,
        baseScale: 1,
        kind: "blood"
      };
    });
    let deathParticleCursor = 0;
    const allocDeathParticle = () => {
      const slot = deathParticlePool[deathParticleCursor];
      deathParticleCursor = (deathParticleCursor + 1) % MAX_DEATH_PARTICLES;
      return slot;
    };
    const spawnEnemyDeathEffect = (en) => {
      const mode = deathEffectRef.current;
      if (mode === "none") return;
      const scaleMult = en.type === "boss" ? 1.5 : en.type === "armored" ? 1.15 : 1;
      const originX = en.x;
      const originY = 1.2 * scaleMult;
      const originZ = en.z;
      if (mode === "blood") {
        const count = Math.min(20, Math.round(14 * scaleMult));
        const mats = sharedDeathMaterials.blood;
        for (let i = 0; i < count; i++) {
          const slot = allocDeathParticle();
          slot.active = true;
          slot.kind = "blood";
          slot.mesh.geometry = bloodDropletGeo;
          slot.mesh.material = mats[i % mats.length];
          slot.mesh.rotation.set(0, 0, 0);
          slot.mesh.visible = true;
          const sc = (0.65 + Math.random() * 0.85) * scaleMult;
          slot.baseScale = sc;
          slot.mesh.scale.setScalar(sc);
          slot.mesh.position.set(
            originX + (Math.random() - 0.5) * 0.6 * scaleMult,
            originY + (Math.random() - 0.4) * 0.8 * scaleMult,
            originZ + (Math.random() - 0.5) * 0.6 * scaleMult
          );
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.8 + Math.random() * 4.5;
          slot.vx = Math.cos(angle) * speed;
          slot.vy = 2.2 + Math.random() * 4.4;
          slot.vz = Math.sin(angle) * speed;
          slot.rx = (Math.random() - 0.5) * 10;
          slot.ry = (Math.random() - 0.5) * 10;
          slot.rz = (Math.random() - 0.5) * 10;
          slot.gravity = 19.5;
          slot.bounce = 0.12;
          slot.timer = 1.4 + Math.random() * 0.6;
          slot.maxTime = slot.timer;
        }
        for (let i = 0; i < 4; i++) {
          const slot = allocDeathParticle();
          slot.active = true;
          slot.kind = "blood";
          slot.mesh.geometry = bloodPoolGeo;
          slot.mesh.material = mats[i % 2];
          slot.mesh.rotation.set(-Math.PI / 2, 0, 0);
          slot.mesh.visible = true;
          const sc = (1.1 + Math.random() * 1.3) * scaleMult;
          slot.baseScale = sc;
          slot.mesh.scale.setScalar(sc);
          slot.mesh.position.set(
            originX + (Math.random() - 0.5) * 1.5 * scaleMult,
            0.035,
            originZ + (Math.random() - 0.5) * 1.5 * scaleMult
          );
          slot.vx = 0;
          slot.vy = 0;
          slot.vz = 0;
          slot.rx = 0;
          slot.ry = 0;
          slot.rz = 0;
          slot.gravity = 0;
          slot.bounce = 0;
          slot.timer = 2.8 + Math.random() * 0.8;
          slot.maxTime = slot.timer;
        }
      } else if (mode === "fireworks") {
        const count = Math.min(28, Math.round(22 * scaleMult));
        const mats = sharedDeathMaterials.fireworks;
        for (let i = 0; i < count; i++) {
          const slot = allocDeathParticle();
          slot.active = true;
          slot.kind = "fireworks";
          slot.mesh.geometry = fireworkStarGeo;
          slot.mesh.material = mats[i % mats.length];
          slot.mesh.rotation.set(0, 0, 0);
          slot.mesh.visible = true;
          const sc = (0.75 + Math.random() * 0.8) * scaleMult;
          slot.baseScale = sc;
          slot.mesh.scale.setScalar(sc);
          slot.mesh.position.set(originX, originY + 0.5 * scaleMult, originZ);
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const burstSpeed = (4.5 + Math.random() * 5) * (0.9 + scaleMult * 0.15);
          slot.vx = Math.sin(phi) * Math.cos(theta) * burstSpeed;
          slot.vy = Math.abs(Math.cos(phi)) * burstSpeed + 4.2;
          slot.vz = Math.sin(phi) * Math.sin(theta) * burstSpeed;
          slot.rx = (Math.random() - 0.5) * 14;
          slot.ry = (Math.random() - 0.5) * 14;
          slot.rz = (Math.random() - 0.5) * 14;
          slot.gravity = 9.8;
          slot.bounce = 0.45;
          slot.timer = 1.15 + Math.random() * 0.45;
          slot.maxTime = slot.timer;
        }
      } else if (mode === "sparks") {
        const count = Math.min(24, Math.round(18 * scaleMult));
        const mats = sharedDeathMaterials.sparks;
        for (let i = 0; i < count; i++) {
          const slot = allocDeathParticle();
          slot.active = true;
          slot.kind = "sparks";
          slot.mesh.geometry = electricArcGeo;
          slot.mesh.material = mats[i % mats.length];
          slot.mesh.visible = true;
          const sc = (0.7 + Math.random() * 0.85) * scaleMult;
          slot.baseScale = sc;
          slot.mesh.scale.setScalar(sc);
          slot.mesh.position.set(
            originX + (Math.random() - 0.5) * 0.5,
            originY + (Math.random() - 0.5) * 0.7,
            originZ + (Math.random() - 0.5) * 0.5
          );
          const angle = Math.random() * Math.PI * 2;
          const speed = 4.2 + Math.random() * 6.5;
          slot.vx = Math.cos(angle) * speed;
          slot.vy = 2.8 + Math.random() * 5.5;
          slot.vz = Math.sin(angle) * speed;
          slot.rx = 0;
          slot.ry = 0;
          slot.rz = 0;
          slot.mesh.lookAt(
            slot.mesh.position.x + slot.vx,
            slot.mesh.position.y + slot.vy,
            slot.mesh.position.z + slot.vz
          );
          slot.gravity = 16.5;
          slot.bounce = 0.62;
          slot.timer = 0.8 + Math.random() * 0.4;
          slot.maxTime = slot.timer;
        }
      } else if (mode === "pixel") {
        const count = Math.min(20, Math.round(16 * scaleMult));
        const mats = sharedDeathMaterials.pixel;
        for (let i = 0; i < count; i++) {
          const slot = allocDeathParticle();
          slot.active = true;
          slot.kind = "pixel";
          slot.mesh.geometry = pixelVoxelGeo;
          slot.mesh.material = mats[i % mats.length];
          slot.mesh.rotation.set(0, 0, 0);
          slot.mesh.visible = true;
          const sc = (0.7 + Math.random() * 0.75) * scaleMult;
          slot.baseScale = sc;
          slot.mesh.scale.setScalar(sc);
          slot.mesh.position.set(
            originX + (Math.random() - 0.5) * 0.85 * scaleMult,
            originY + (Math.random() - 0.5) * 1.1 * scaleMult,
            originZ + (Math.random() - 0.5) * 0.85 * scaleMult
          );
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.5 + Math.random() * 4.8;
          slot.vx = Math.cos(angle) * speed;
          slot.vy = 3.4 + Math.random() * 5;
          slot.vz = Math.sin(angle) * speed;
          slot.rx = (Math.random() - 0.5) * 12;
          slot.ry = (Math.random() - 0.5) * 12;
          slot.rz = (Math.random() - 0.5) * 12;
          slot.gravity = 21;
          slot.bounce = 0.52;
          slot.timer = 1.25 + Math.random() * 0.45;
          slot.maxTime = slot.timer;
        }
      }
    };
    const grenadeGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const explosionGeo = new THREE.SphereGeometry(GRENADE_RADIUS * 0.72, 12, 12);
    const matGrenade = new THREE.MeshStandardMaterial({
      color: 4153874,
      roughness: 0.7,
      metalness: 0.2
    });
    const matExplosion = new THREE.MeshBasicMaterial({
      color: 16347926,
      transparent: true,
      opacity: 0.72
    });
    const bulletHoleGeo = new THREE.CircleGeometry(0.085, 8);
    const matBulletHole = new THREE.MeshBasicMaterial({
      color: 1579035,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const smokeGeo = new THREE.DodecahedronGeometry(0.55, 0);
    const matSmoke = new THREE.MeshBasicMaterial({
      color: 6583435,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });
    const sparkGeo = new THREE.BoxGeometry(0.035, 0.035, 0.14);
    const sharedSparkMaterials = {
      16707722: new THREE.MeshBasicMaterial({ color: 16707722 }),
      3718648: new THREE.MeshBasicMaterial({ color: 3718648 }),
      16007006: new THREE.MeshBasicMaterial({ color: 16007006 }),
      16498468: new THREE.MeshBasicMaterial({ color: 16498468 }),
      16347926: new THREE.MeshBasicMaterial({ color: 16347926 })
    };
    const grenadePool = Array.from({ length: MAX_GRENADES }, () => {
      const mesh = new THREE.Mesh(grenadeGeo, matGrenade);
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { mesh, active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, fuse: 0 };
    });
    let grenadeCursor = 0;
    const explosionPool = Array.from({ length: MAX_EXPLOSIONS }, () => {
      const mesh = new THREE.Mesh(explosionGeo, matExplosion);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return { mesh, active: false, timer: 0, maxTime: 0.35 };
    });
    let explosionCursor = 0;
    const bulletHolePool = Array.from({ length: MAX_BULLET_HOLES }, () => {
      const mesh = new THREE.Mesh(bulletHoleGeo, matBulletHole);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return { mesh, active: false, timer: 0, maxTime: 12 };
    });
    let bulletHoleCursor = 0;
    const smokeParticlePool = Array.from({ length: MAX_SMOKE_PARTICLES }, () => {
      const mesh = new THREE.Mesh(smokeGeo, matSmoke);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return { mesh, active: false, vx: 0, vy: 0, vz: 0, timer: 0, maxTime: 4, baseScale: 1 };
    });
    let smokeCursor = 0;
    const sparkParticlePool = Array.from({ length: MAX_SPARK_PARTICLES }, () => {
      const mesh = new THREE.Mesh(sparkGeo, sharedSparkMaterials[16707722]);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.noShadow = true;
      scene.add(mesh);
      return { mesh, active: false, vx: 0, vy: 0, vz: 0, timer: 0, maxTime: 0.35 };
    });
    let sparkCursor = 0;
    const tmpLookTarget = new THREE.Vector3();
    const spawnBulletHole = (point, normal) => {
      if (!realisticSettingsRef.current.bulletImpacts) return;
      const slot = bulletHolePool[bulletHoleCursor];
      bulletHoleCursor = (bulletHoleCursor + 1) % MAX_BULLET_HOLES;
      slot.active = true;
      slot.timer = 12;
      slot.maxTime = 12;
      slot.mesh.visible = true;
      slot.mesh.position.copy(point).addScaledVector(normal, 0.015);
      tmpLookTarget.copy(point).add(normal);
      slot.mesh.lookAt(tmpLookTarget);
    };
    const spawnImpactSparks = (origin, dir, count, colorHex = 16707722) => {
      if (!realisticSettingsRef.current.muzzleSparks) return;
      const mat = sharedSparkMaterials[colorHex] || sharedSparkMaterials[16707722];
      for (let i = 0; i < count; i++) {
        const slot = sparkParticlePool[sparkCursor];
        sparkCursor = (sparkCursor + 1) % MAX_SPARK_PARTICLES;
        slot.active = true;
        slot.mesh.material = mat;
        slot.mesh.visible = true;
        slot.mesh.position.copy(origin);
        const spread = 3.6;
        const vx = dir.x * 4.5 + (Math.random() - 0.5) * spread;
        const vy = dir.y * 4.5 + (Math.random() - 0.2) * spread;
        const vz = dir.z * 4.5 + (Math.random() - 0.5) * spread;
        tmpLookTarget.set(origin.x + vx, origin.y + vy, origin.z + vz);
        slot.mesh.lookAt(tmpLookTarget);
        slot.vx = vx;
        slot.vy = vy;
        slot.vz = vz;
        slot.timer = 0.22 + Math.random() * 0.12;
        slot.maxTime = 0.34;
      }
    };
    const spawnGrenadeSmokePlume = (gx, gy, gz) => {
      if (!realisticSettingsRef.current.grenadeSmoke) return;
      for (let i = 0; i < 12; i++) {
        const slot = smokeParticlePool[smokeCursor];
        smokeCursor = (smokeCursor + 1) % MAX_SMOKE_PARTICLES;
        const angle = i / 12 * Math.PI * 2 + Math.random() * 0.4;
        const rad = Math.random() * 2.1;
        const baseScale = 0.75 + Math.random() * 0.8;
        slot.active = true;
        slot.mesh.visible = true;
        slot.mesh.position.set(
          gx + Math.cos(angle) * rad,
          Math.max(0.4, gy) + Math.random() * 0.8,
          gz + Math.sin(angle) * rad
        );
        slot.mesh.scale.setScalar(baseScale);
        slot.vx = Math.cos(angle) * (1.2 + Math.random() * 1.5);
        slot.vy = 1.4 + Math.random() * 1.6;
        slot.vz = Math.sin(angle) * (1.2 + Math.random() * 1.5);
        slot.timer = 2.8 + Math.random() * 1;
        slot.maxTime = slot.timer;
        slot.baseScale = baseScale;
      }
    };
    const warmupPools = () => {
      const sampleMeshes = [
        acidProjectilePool[0].mesh,
        acidPuddlePool[0].mesh,
        acidSplashPool[0].mesh,
        grenadePool[0].mesh,
        explosionPool[0].mesh,
        bulletHolePool[0].mesh,
        smokeParticlePool[0].mesh,
        sparkParticlePool[0].mesh,
        deathParticlePool[0].mesh
      ];
      for (const m of sampleMeshes) {
        m.visible = true;
        m.position.set(0, -50, 0);
      }
      muzzleFlash.visible = true;
      tracerLine.visible = true;
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      for (const m of sampleMeshes) {
        m.visible = false;
      }
      muzzleFlash.visible = false;
      tracerLine.visible = false;
    };
    warmupPools();
    const BASE_EYE_HEIGHT = 1.75;
    const JUMP_VELOCITY = 7.4;
    const GRAVITY = 21;
    const player = {
      x: 0,
      y: BASE_EYE_HEIGHT,
      vy: 0,
      isGrounded: true,
      z: 2.5,
      yaw: 0,
      pitch: 0,
      bobPhase: 0,
      recoil: 0,
      muzzleTimer: 0,
      tracerTimer: 0,
      fireCooldown: 0
    };
    const canOccupy = (nx, nz, radius = 0.55) => {
      if (nx < -WORLD_HALF + 1.5 || nx > WORLD_HALF - 1.5 || nz < -WORLD_HALF + 1.5 || nz > WORLD_HALF - 1.5) {
        return false;
      }
      for (const c of colliders) {
        if (nx + radius > c.minX && nx - radius < c.maxX && nz + radius > c.minZ && nz - radius < c.maxZ) {
          return false;
        }
      }
      return true;
    };
    let lookPointerId = null;
    let lastLookX = 0;
    let lastLookY = 0;
    let hasLastCursor = false;
    let isRmbHeld = false;
    let isToggleAimEngaged = false;
    const getPointerLockEl = () => {
      const doc = document;
      return document.pointerLockElement || doc.mozPointerLockElement || doc.webkitPointerLockElement || null;
    };
    const requestCanvasPointerLock = () => {
      const el = canvas;
      try {
        if (el.requestPointerLock) {
          const res = el.requestPointerLock();
          if (res && typeof res.catch === "function") {
            res.catch(() => {
            });
          }
        } else if (el.mozRequestPointerLock) {
          el.mozRequestPointerLock();
        } else if (el.webkitRequestPointerLock) {
          el.webkitRequestPointerLock();
        }
      } catch {
      }
    };
    const exitCanvasPointerLock = () => {
      const doc = document;
      try {
        if (document.exitPointerLock) {
          document.exitPointerLock();
        } else if (doc.mozExitPointerLock) {
          doc.mozExitPointerLock();
        } else if (doc.webkitExitPointerLock) {
          doc.webkitExitPointerLock();
        }
      } catch {
      }
    };
    const engageToggleMouseLook = (clientX, clientY) => {
      isToggleAimEngaged = true;
      setIsMouseLookActive(true);
      if (typeof clientX === "number" && typeof clientY === "number") {
        lastLookX = clientX;
        lastLookY = clientY;
        hasLastCursor = true;
      }
      if (getPointerLockEl() !== canvas) {
        requestCanvasPointerLock();
      }
    };
    const disengageToggleMouseLook = () => {
      isToggleAimEngaged = false;
      hasLastCursor = false;
      setIsMouseLookActive(false);
      if (getPointerLockEl() === canvas) {
        exitCanvasPointerLock();
      }
    };
    const startPcRmbAim = (clientX, clientY, pointerId) => {
      isRmbHeld = true;
      setIsMouseLookActive(true);
      lastLookX = clientX;
      lastLookY = clientY;
      hasLastCursor = true;
      if (getPointerLockEl() !== canvas) {
        requestCanvasPointerLock();
      }
      if (pointerId !== void 0 && lookPointerId === null) {
        lookPointerId = pointerId;
        try {
          canvas.setPointerCapture(pointerId);
        } catch {
        }
      }
    };
    const stopPcRmbAim = (pointerId) => {
      isRmbHeld = false;
      if (!isToggleAimEngaged) {
        setIsMouseLookActive(false);
      }
      if (pointerId !== void 0 && pointerId === lookPointerId) {
        lookPointerId = null;
        try {
          if (canvas.hasPointerCapture(pointerId)) {
            canvas.releasePointerCapture(pointerId);
          }
        } catch {
        }
      } else if (pointerId === void 0) {
        lookPointerId = null;
      }
      if (!isToggleAimEngaged && getPointerLockEl() === canvas) {
        exitCanvasPointerLock();
      }
    };
    const triggerPcLeftFire = () => {
      if (medkitUseTimerRef.current > 0) {
        medkitUseTimerRef.current = 0;
        setMedkitProgress(0);
      }
      fireRequestedRef.current = true;
      isFiringHeldRef.current = true;
    };
    const onPointerLockChange = () => {
      const locked = getPointerLockEl() === canvas;
      setIsPointerLocked(locked);
      if (locked) {
        if (lookPointerId !== null) {
          try {
            if (canvas.hasPointerCapture(lookPointerId)) {
              canvas.releasePointerCapture(lookPointerId);
            }
          } catch {
          }
          lookPointerId = null;
        }
        const mode = pcMouseLookModeRef.current;
        if (controlModeRef.current === "pc" && mode === "rmb" && !isRmbHeld) {
          exitCanvasPointerLock();
        }
      } else {
        if (isToggleAimEngaged && pcMouseLookModeRef.current === "toggle") {
          isToggleAimEngaged = false;
          hasLastCursor = false;
          setIsMouseLookActive(false);
        }
        if (controlModeRef.current !== "pc") {
          isFiringHeldRef.current = false;
        }
      }
    };
    const onPointerLockError = () => {
      setIsPointerLocked(false);
    };
    const onMouseMoveGlobal = (e) => {
      if (pausedRef.current) return;
      if (controlModeRef.current !== "pc") return;
      const locked = getPointerLockEl() === canvas;
      const lookMode = pcMouseLookModeRef.current;
      if (locked) {
        if (lookMode === "rmb" && !isRmbHeld && (e.buttons & 2) === 0) {
          stopPcRmbAim();
          return;
        }
        const sensScale = 14e-4 + sensitivityRef.current / 100 * 42e-4;
        player.yaw -= e.movementX * sensScale;
        player.pitch = THREE.MathUtils.clamp(player.pitch - e.movementY * sensScale * 0.85, -0.85, 0.85);
        return;
      }
      if (lookMode === "free") {
        const rect = canvas.getBoundingClientRect();
        const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
        if (!inside) {
          hasLastCursor = false;
          return;
        }
        if (!hasLastCursor) {
          lastLookX = e.clientX;
          lastLookY = e.clientY;
          hasLastCursor = true;
          return;
        }
        const dx = e.clientX - lastLookX;
        const dy = e.clientY - lastLookY;
        lastLookX = e.clientX;
        lastLookY = e.clientY;
        const sensScale = 24e-4 + sensitivityRef.current / 100 * 58e-4;
        player.yaw -= dx * sensScale;
        player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sensScale * 0.8, -0.8, 0.8);
        return;
      }
      if (lookMode === "toggle" && isToggleAimEngaged) {
        const dx = typeof e.movementX === "number" && e.movementX !== 0 ? e.movementX : hasLastCursor ? e.clientX - lastLookX : 0;
        const dy = typeof e.movementY === "number" && e.movementY !== 0 ? e.movementY : hasLastCursor ? e.clientY - lastLookY : 0;
        lastLookX = e.clientX;
        lastLookY = e.clientY;
        hasLastCursor = true;
        const sensScale = 22e-4 + sensitivityRef.current / 100 * 55e-4;
        player.yaw -= dx * sensScale;
        player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sensScale * 0.8, -0.8, 0.8);
        return;
      }
      if (lookMode === "rmb" && isRmbHeld) {
        if ((e.buttons & 2) === 0) {
          stopPcRmbAim();
          return;
        }
        const dx = typeof e.movementX === "number" && e.movementX !== 0 ? e.movementX : e.clientX - lastLookX;
        const dy = typeof e.movementY === "number" && e.movementY !== 0 ? e.movementY : e.clientY - lastLookY;
        lastLookX = e.clientX;
        lastLookY = e.clientY;
        const sensScale = 22e-4 + sensitivityRef.current / 100 * 55e-4;
        player.yaw -= dx * sensScale;
        player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sensScale * 0.75, -0.75, 0.75);
      }
    };
    const onMouseDownGlobal = (e) => {
      if (pausedRef.current) return;
      if (controlModeRef.current !== "pc") return;
      const locked = getPointerLockEl() === canvas;
      const insideCanvas = e.target === canvas || locked || isRmbHeld || isToggleAimEngaged;
      if (!insideCanvas) return;
      if (e.target?.closest?.('button, [data-joystick="true"]')) return;
      const lookMode = pcMouseLookModeRef.current;
      if (e.button === 0) {
        if (lookMode === "toggle" && !isToggleAimEngaged && !locked) {
          engageToggleMouseLook(e.clientX, e.clientY);
        }
        triggerPcLeftFire();
      } else if (e.button === 2) {
        e.preventDefault();
        if (lookMode === "toggle") {
          if (isToggleAimEngaged || locked) {
            disengageToggleMouseLook();
          } else {
            engageToggleMouseLook(e.clientX, e.clientY);
          }
        } else if (lookMode === "rmb") {
          if (!isRmbHeld) {
            startPcRmbAim(e.clientX, e.clientY);
          } else if (!locked) {
            requestCanvasPointerLock();
          }
        }
      }
    };
    const onMouseUpGlobal = (e) => {
      if (e.button === 0 && controlModeRef.current === "pc") {
        isFiringHeldRef.current = false;
      }
      if (e.button === 2 && controlModeRef.current === "pc" && pcMouseLookModeRef.current === "rmb") {
        stopPcRmbAim();
      }
    };
    const onWindowBlurLook = () => {
      isFiringHeldRef.current = false;
      hasLastCursor = false;
      stopPcRmbAim();
      disengageToggleMouseLook();
    };
    const onContextMenu = (e) => {
      if (controlModeRef.current === "pc" || isRmbHeld || isToggleAimEngaged) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onPointerDown = (e) => {
      if (pausedRef.current) return;
      if (e.target.closest('button, [data-joystick="true"]')) return;
      if (controlModeRef.current === "pc" && e.pointerType === "mouse") {
        const lookMode = pcMouseLookModeRef.current;
        if (e.button === 0) {
          if (lookMode === "toggle" && !isToggleAimEngaged && getPointerLockEl() !== canvas) {
            engageToggleMouseLook(e.clientX, e.clientY);
          }
          triggerPcLeftFire();
          return;
        }
        if (e.button === 2 && lookMode === "rmb") {
          e.preventDefault();
          startPcRmbAim(e.clientX, e.clientY, e.pointerId);
          return;
        }
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (lookPointerId !== null) return;
      lookPointerId = e.pointerId;
      lastLookX = e.clientX;
      lastLookY = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
      }
    };
    const onPointerMove = (e) => {
      if (pausedRef.current) return;
      if (getPointerLockEl() === canvas) return;
      if (controlModeRef.current === "pc" && e.pointerType === "mouse") {
        if (pcMouseLookModeRef.current !== "rmb" || !isRmbHeld) return;
        if ((e.buttons & 2) === 0) {
          stopPcRmbAim(e.pointerId);
          return;
        }
        const dx2 = e.clientX - lastLookX;
        const dy2 = e.clientY - lastLookY;
        lastLookX = e.clientX;
        lastLookY = e.clientY;
        const sensScale2 = 22e-4 + sensitivityRef.current / 100 * 55e-4;
        player.yaw -= dx2 * sensScale2;
        player.pitch = THREE.MathUtils.clamp(player.pitch - dy2 * sensScale2 * 0.75, -0.75, 0.75);
        return;
      }
      if (e.pointerId !== lookPointerId) return;
      const dx = e.clientX - lastLookX;
      const dy = e.clientY - lastLookY;
      lastLookX = e.clientX;
      lastLookY = e.clientY;
      const sensScale = 22e-4 + sensitivityRef.current / 100 * 55e-4;
      player.yaw -= dx * sensScale;
      player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sensScale * 0.75, -0.75, 0.75);
    };
    const onPointerUp = (e) => {
      if (controlModeRef.current === "pc" && e.pointerType === "mouse") {
        if (e.button === 0 || (e.buttons & 1) === 0) {
          isFiringHeldRef.current = false;
        }
        if (pcMouseLookModeRef.current === "rmb" && (e.button === 2 || (e.buttons & 2) === 0)) {
          stopPcRmbAim(e.pointerId);
        }
        return;
      }
      if (e.pointerId !== lookPointerId) return;
      lookPointerId = null;
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
      }
    };
    document.addEventListener("pointerlockchange", onPointerLockChange);
    document.addEventListener("mozpointerlockchange", onPointerLockChange);
    document.addEventListener("webkitpointerlockchange", onPointerLockChange);
    document.addEventListener("pointerlockerror", onPointerLockError);
    document.addEventListener("mozpointerlockerror", onPointerLockError);
    document.addEventListener("mousemove", onMouseMoveGlobal);
    document.addEventListener("mousedown", onMouseDownGlobal);
    document.addEventListener("contextmenu", onContextMenu, true);
    window.addEventListener("mouseup", onMouseUpGlobal);
    window.addEventListener("blur", onWindowBlurLook);
    canvas.addEventListener("contextmenu", onContextMenu);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("lostpointercapture", onPointerUp);
    const raycaster = new THREE.Raycaster();
    raycaster.far = 75;
    const screenCenterNDC = new THREE.Vector2(0, 0);
    const enemyHitSet = /* @__PURE__ */ new Set();
    const enemyByHitMesh = /* @__PURE__ */ new Map();
    for (const en of enemies) {
      enemyHitSet.add(en.bodyMesh);
      enemyHitSet.add(en.headMesh);
      enemyByHitMesh.set(en.bodyMesh, { enemy: en, isHeadshot: false });
      enemyByHitMesh.set(en.headMesh, { enemy: en, isHeadshot: true });
    }
    const worldShootableTargets = [];
    scene.traverse((obj) => {
      if (obj.isMesh) {
        const m = obj;
        if (m.userData.noShadow || m === muzzleFlash || m.parent === weaponGroup || m.parent?.parent === weaponGroup) return;
        worldShootableTargets.push(m);
      }
    });
    const tmpStartWorld = new THREE.Vector3();
    const tmpEndWorld = new THREE.Vector3();
    const tmpForwardDir = new THREE.Vector3();
    const tmpNegDir = new THREE.Vector3();
    const tmpWorldNormal = new THREE.Vector3();
    const raycastHits = [];
    const performFire = () => {
      const weapon = weaponTypeRef.current;
      const isBlaster = weapon === "blaster";
      const isAk47 = weapon === "ak47";
      const isAcid = weapon === "acid";
      const upg = upgradesRef.current;
      if (reloadTimerRef.current > 0) {
        return;
      }
      if (magAmmoRef.current[weapon] <= 0) {
        isFiringHeldRef.current = false;
        player.fireCooldown = 0.22;
        if (reserveAmmoRef.current > 0) {
          reloadRequestedRef.current = true;
        } else {
          playAmmoSound("empty");
        }
        return;
      }
      magAmmoRef.current[weapon] = Math.max(0, magAmmoRef.current[weapon] - 1);
      const baseCooldown = isAcid ? 0.075 : isAk47 ? 0.13 : isBlaster ? 0.28 : 0.22;
      player.fireCooldown = baseCooldown * Math.pow(0.86, upg.fireRate);
      player.recoil = isAcid ? 0.035 : isAk47 ? 0.095 : isBlaster ? 0.11 : 0.075;
      player.muzzleTimer = 0.075;
      player.tracerTimer = isAcid ? 0 : 0.085;
      if (graphicsModeRef.current === "realistic" && realisticSettingsRef.current.muzzleLighting) {
        muzzlePointLight.color.setHex(isAcid ? 4906624 : isBlaster ? 3718648 : 16758531);
        muzzlePointLight.intensity = isAk47 ? 5.2 : 4.2;
      } else {
        muzzlePointLight.intensity = 0;
      }
      ak47WeaponModel.visible = isAk47;
      acidWeaponModel.visible = isAcid;
      standardWeaponModel.visible = !isAk47 && !isAcid;
      stripe.material = isBlaster ? matGunBlaster : matGunAccent;
      muzzleFlash.position.z = isAk47 ? -0.92 : isAcid ? -0.84 : -0.75;
      muzzleFlash.material.color.setHex(isAcid ? 4906624 : 16707722);
      tracerMat.color.setHex(isAk47 ? 16498468 : isBlaster ? 3718648 : 16096779);
      muzzleFlash.getWorldPosition(tmpStartWorld);
      tmpForwardDir.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
      if (isAcid) {
        const dmgBonus = upg.damage * 0.35;
        const dropDamage = 0.65 + dmgBonus;
        for (let d = 0; d < 2; d++) {
          let slot = null;
          for (let k = 0; k < MAX_ACID_PROJECTILES; k++) {
            if (!acidProjectilePool[k].active) {
              slot = acidProjectilePool[k];
              break;
            }
          }
          if (!slot) break;
          slot.active = true;
          slot.mesh.visible = true;
          const sc = 0.85 + Math.random() * 0.5;
          slot.mesh.scale.setScalar(sc);
          slot.mesh.position.copy(tmpStartWorld);
          const spread = 0.085;
          const dirX = tmpForwardDir.x + (Math.random() - 0.5) * spread;
          const dirY = tmpForwardDir.y + (Math.random() - 0.5) * spread * 0.8 + 0.055;
          const dirZ = tmpForwardDir.z + (Math.random() - 0.5) * spread;
          const speed = 21.5 + Math.random() * 4.5;
          slot.x = tmpStartWorld.x;
          slot.y = tmpStartWorld.y;
          slot.z = tmpStartWorld.z;
          slot.vx = dirX * speed;
          slot.vy = dirY * speed;
          slot.vz = dirZ * speed;
          slot.life = 1.5;
          slot.damage = dropDamage;
        }
        playShootSound(false, weapon);
        return;
      }
      if (graphicsModeRef.current === "realistic") {
        spawnImpactSparks(tmpStartWorld, tmpForwardDir, 3, isBlaster ? 3718648 : 16707722);
      }
      raycaster.setFromCamera(screenCenterNDC, camera);
      raycastHits.length = 0;
      raycaster.intersectObjects(worldShootableTargets, false, raycastHits);
      raycaster.ray.at(55, tmpEndWorld);
      let hitEnemy = null;
      let isHeadshot = false;
      if (raycastHits.length > 0) {
        const firstHit = raycastHits[0];
        tmpEndWorld.copy(firstHit.point);
        const enemyHitInfo = enemyByHitMesh.get(firstHit.object);
        if (enemyHitInfo && enemyHitInfo.enemy.alive) {
          hitEnemy = enemyHitInfo.enemy;
          isHeadshot = enemyHitInfo.isHeadshot;
          if (graphicsModeRef.current === "realistic") {
            tmpNegDir.copy(tmpForwardDir).negate();
            spawnImpactSparks(tmpEndWorld, tmpNegDir, 5, 16007006);
          }
        } else if (firstHit.face && graphicsModeRef.current === "realistic") {
          tmpWorldNormal.copy(firstHit.face.normal).transformDirection(firstHit.object.matrixWorld).normalize();
          spawnBulletHole(tmpEndWorld, tmpWorldNormal);
          spawnImpactSparks(tmpEndWorld, tmpWorldNormal, 4, isBlaster ? 3718648 : 16498468);
        }
      }
      const posAttr = tracerGeo.attributes.position;
      posAttr.setXYZ(0, tmpStartWorld.x, tmpStartWorld.y, tmpStartWorld.z);
      posAttr.setXYZ(1, tmpEndWorld.x, tmpEndWorld.y, tmpEndWorld.z);
      posAttr.needsUpdate = true;
      tracerLine.visible = true;
      if (hitEnemy) {
        const baseDmg = isAk47 ? 2.2 : isBlaster ? 2 : 1;
        const dmgBonus = upg.damage * 0.65;
        const dmg = (baseDmg + dmgBonus) * (isHeadshot ? 1.6 : 1);
        hitEnemy.hp -= dmg;
        hitEnemy.hitFlash = 0.16;
        triggerHitMarker(140);
        playShootSound(true, weapon);
        if (hitEnemy.hp <= 0) {
          hitEnemy.alive = false;
          hitEnemy.group.visible = false;
          spawnEnemyDeathEffect(hitEnemy);
          hitEnemy.respawnTimer = hitEnemy.type === "boss" ? 14 : hitEnemy.type === "armored" ? 9 : 6;
          const mult = isHeadshot ? 1.35 : 1;
          playerScoreRef.current += Math.round(hitEnemy.scoreReward * mult);
          playerCoinsRef.current += Math.round(hitEnemy.coinReward * mult);
        }
      } else {
        playShootSound(false, weapon);
      }
    };
    const spawnThrownGrenade = () => {
      if (grenadesRef.current <= 0) return;
      grenadesRef.current -= 1;
      const forwardX = -Math.sin(player.yaw) * Math.cos(player.pitch);
      const forwardY = Math.sin(player.pitch);
      const forwardZ = -Math.cos(player.yaw) * Math.cos(player.pitch);
      const slot = grenadePool[grenadeCursor];
      grenadeCursor = (grenadeCursor + 1) % MAX_GRENADES;
      slot.active = true;
      slot.mesh.visible = true;
      slot.mesh.castShadow = graphicsModeRef.current === "realistic";
      const startX = player.x + forwardX * 0.6;
      const startY = player.y - 0.15;
      const startZ = player.z + forwardZ * 0.6;
      slot.mesh.position.set(startX, startY, startZ);
      const throwSpeed = 16.5;
      slot.x = startX;
      slot.y = startY;
      slot.z = startZ;
      slot.vx = forwardX * throwSpeed;
      slot.vy = forwardY * throwSpeed + 5.2;
      slot.vz = forwardZ * throwSpeed;
      slot.fuse = 1.55;
    };
    const tmpGrenadeOrigin = new THREE.Vector3();
    const tmpUpVec = new THREE.Vector3(0, 1, 0);
    const detonateGrenade = (gx, gy, gz) => {
      const slot = explosionPool[explosionCursor];
      explosionCursor = (explosionCursor + 1) % MAX_EXPLOSIONS;
      slot.active = true;
      slot.timer = 0.35;
      slot.maxTime = 0.35;
      slot.mesh.visible = true;
      slot.mesh.scale.set(0.4, 0.4, 0.4);
      slot.mesh.position.set(gx, Math.max(0.6, gy), gz);
      if (graphicsModeRef.current === "realistic") {
        spawnGrenadeSmokePlume(gx, gy, gz);
        tmpGrenadeOrigin.set(gx, Math.max(0.5, gy), gz);
        spawnImpactSparks(tmpGrenadeOrigin, tmpUpVec, 10, 16347926);
      }
      let anyHit = false;
      for (const en of enemies) {
        if (!en.alive) continue;
        const dist = Math.hypot(en.x - gx, en.z - gz);
        if (dist <= GRENADE_RADIUS) {
          anyHit = true;
          const falloff = Math.max(0.35, 1 - dist / (GRENADE_RADIUS * 1.15));
          en.hp -= GRENADE_DAMAGE * falloff;
          en.hitFlash = 0.25;
          if (en.hp <= 0) {
            en.alive = false;
            en.group.visible = false;
            spawnEnemyDeathEffect(en);
            en.respawnTimer = en.type === "boss" ? 14 : en.type === "armored" ? 9 : 6;
            playerScoreRef.current += en.scoreReward;
            playerCoinsRef.current += en.coinReward;
          }
        }
      }
      if (anyHit) {
        triggerHitMarker(180);
      }
      playShootSound(anyHit, "ak47");
    };
    let frameId;
    let lastTime = performance.now();
    let lastHudSync = 0;
    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1e3, 0.1);
      lastTime = now;
      if (Math.abs(camera.fov - fovRef.current) > 0.05) {
        camera.fov = fovRef.current;
        camera.updateProjectionMatrix();
      }
      const activeWeapon = weaponTypeRef.current;
      ak47WeaponModel.visible = activeWeapon === "ak47";
      acidWeaponModel.visible = activeWeapon === "acid";
      standardWeaponModel.visible = activeWeapon !== "ak47" && activeWeapon !== "acid";
      if (activeWeapon !== "ak47" && activeWeapon !== "acid") {
        stripe.material = activeWeapon === "blaster" ? matGunBlaster : matGunAccent;
      }
      if (resetRequestedRef.current) {
        resetRequestedRef.current = false;
        player.x = 0;
        player.y = BASE_EYE_HEIGHT;
        player.vy = 0;
        player.isGrounded = true;
        player.z = 2.5;
        player.yaw = 0;
        player.pitch = 0;
        playerHealthRef.current = 100;
        playerShieldRef.current = 25;
        playerScoreRef.current = 0;
        playerCoinsRef.current = 280;
        magAmmoRef.current = {
          rifle: WEAPON_MAG_SIZES.rifle,
          blaster: WEAPON_MAG_SIZES.blaster,
          ak47: WEAPON_MAG_SIZES.ak47,
          acid: WEAPON_MAG_SIZES.acid
        };
        reserveAmmoRef.current = INITIAL_RESERVE_AMMO;
        reloadTimerRef.current = 0;
        reloadRequestedRef.current = false;
        stimActiveTimerRef.current = 0;
        for (const ap of ammoPickups) {
          ap.collected = false;
          ap.respawnTimer = 0;
          ap.group.visible = true;
        }
        for (const item of grenadePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of explosionPool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of bulletHolePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of smokeParticlePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of sparkParticlePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of deathParticlePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of acidProjectilePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of acidPuddlePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        for (const item of acidSplashPool) {
          item.active = false;
          item.mesh.visible = false;
        }
        enemies.forEach((en, idx) => {
          const [sx, sz] = enemySpawnSpecs[idx];
          en.x = sx;
          en.z = sz;
          en.hp = en.maxHp;
          en.alive = true;
          en.hitFlash = 0;
          en.acidTimer = 0;
          en.acidTickTimer = 0;
          en.group.visible = true;
          en.group.position.set(sx, 0, sz);
          en.respawnTimer = 0;
        });
      }
      if (respawnRequestedRef.current) {
        respawnRequestedRef.current = false;
        player.x = 0;
        player.y = BASE_EYE_HEIGHT;
        player.vy = 0;
        player.isGrounded = true;
        player.z = 2.5;
        player.yaw = 0;
        player.pitch = 0;
        playerHealthRef.current = getMaxHealth(upgradesRef.current.armor);
        playerShieldRef.current = 25;
        stimActiveTimerRef.current = 0;
        for (const item of grenadePool) {
          item.active = false;
          item.mesh.visible = false;
        }
        enemies.forEach((en, idx) => {
          const [sx, sz] = enemySpawnSpecs[idx];
          en.x = sx;
          en.z = sz;
          en.hp = en.maxHp;
          en.alive = true;
          en.group.visible = true;
          en.group.position.set(sx, 0, sz);
          en.respawnTimer = 0;
          en.attackCooldown = 1.5 + idx * 0.25;
        });
      }
      applyGraphicsSettings();
      if (pausedRef.current) {
        if (isToggleAimEngaged || isRmbHeld) {
          disengageToggleMouseLook();
          stopPcRmbAim();
        }
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(tick);
        return;
      }
      if (toggleMouseLookRequestedRef.current) {
        toggleMouseLookRequestedRef.current = false;
        if (isToggleAimEngaged || getPointerLockEl() === canvas) {
          disengageToggleMouseLook();
        } else {
          engageToggleMouseLook();
        }
      }
      const isUsingMedkit = medkitUseTimerRef.current > 0;
      if (isUsingMedkit) {
        medkitUseTimerRef.current = Math.max(0, medkitUseTimerRef.current - dt);
        if (medkitUseTimerRef.current === 0) {
          if (medkitsRef.current > 0) {
            medkitsRef.current -= 1;
            const maxHp = getMaxHealth(upgradesRef.current.armor);
            playerHealthRef.current = Math.min(maxHp, playerHealthRef.current + MEDKIT_HEAL_AMOUNT);
          }
        }
      }
      if (stimActiveTimerRef.current > 0) {
        stimActiveTimerRef.current = Math.max(0, stimActiveTimerRef.current - dt);
      }
      if (reloadRequestedRef.current) {
        reloadRequestedRef.current = false;
        const w = weaponTypeRef.current;
        const maxMag = WEAPON_MAG_SIZES[w];
        if (reloadTimerRef.current <= 0 && magAmmoRef.current[w] < maxMag && reserveAmmoRef.current > 0) {
          const speedMult = Math.pow(0.9, upgradesRef.current.fireRate);
          const dur = WEAPON_RELOAD_DURATIONS[w] * speedMult;
          reloadDurationRef.current = dur;
          reloadTimerRef.current = dur;
          isFiringHeldRef.current = false;
          playAmmoSound("reload");
        }
      }
      if (reloadTimerRef.current > 0) {
        reloadTimerRef.current = Math.max(0, reloadTimerRef.current - dt);
        if (reloadTimerRef.current === 0) {
          const w = weaponTypeRef.current;
          const maxMag = WEAPON_MAG_SIZES[w];
          const needed = Math.max(0, maxMag - magAmmoRef.current[w]);
          const loaded = Math.min(needed, reserveAmmoRef.current);
          magAmmoRef.current[w] += loaded;
          reserveAmmoRef.current -= loaded;
          playAmmoSound("reload");
        }
      }
      for (const ap of ammoPickups) {
        if (ap.collected) {
          ap.respawnTimer -= dt;
          if (ap.respawnTimer <= 0) {
            ap.collected = false;
            ap.group.visible = true;
          }
          continue;
        }
        ap.group.rotation.y += dt * 1.6;
        ap.group.position.y = 0.32 + Math.sin(now * 4e-3 + ap.id) * 0.05;
        const dist = Math.hypot(player.x - ap.x, player.z - ap.z);
        if (dist <= 1.25 && reserveAmmoRef.current < MAX_RESERVE_AMMO) {
          const added = Math.min(ap.amount, MAX_RESERVE_AMMO - reserveAmmoRef.current);
          reserveAmmoRef.current += added;
          ap.collected = true;
          ap.group.visible = false;
          ap.respawnTimer = 22;
          playAmmoSound("pickup");
          setAmmoPickupBanner(`+${added} патронов`);
          if (pickupBannerTimerRef.current !== null) {
            window.clearTimeout(pickupBannerTimerRef.current);
          }
          pickupBannerTimerRef.current = window.setTimeout(() => {
            setAmmoPickupBanner(null);
          }, 1800);
        }
      }
      if (throwGrenadeRequestedRef.current) {
        throwGrenadeRequestedRef.current = false;
        spawnThrownGrenade();
      }
      for (let i = 0; i < MAX_ACID_PROJECTILES; i++) {
        const drop = acidProjectilePool[i];
        if (!drop.active) continue;
        drop.life -= dt;
        drop.vy -= 17.5 * dt;
        const nx = drop.x + drop.vx * dt;
        const ny = drop.y + drop.vy * dt;
        const nz = drop.z + drop.vz * dt;
        let hitEnemy = null;
        for (const en of enemies) {
          if (!en.alive) continue;
          const hitRadius = en.type === "boss" ? 1.25 : en.type === "armored" ? 0.9 : 0.78;
          const hitHeight = en.type === "boss" ? 3.5 : en.type === "armored" ? 2.7 : 2.35;
          if (ny >= 0 && ny <= hitHeight && Math.hypot(nx - en.x, nz - en.z) <= hitRadius) {
            hitEnemy = en;
            break;
          }
        }
        if (hitEnemy) {
          spawnAcidSplash(nx, Math.max(0.4, ny), nz, 5);
          hitEnemy.hp -= drop.damage;
          hitEnemy.hitFlash = 0.1;
          hitEnemy.acidTimer = Math.max(hitEnemy.acidTimer, 3.6);
          triggerHitMarker(120);
          if (hitEnemy.hp <= 0) {
            hitEnemy.alive = false;
            hitEnemy.group.visible = false;
            spawnEnemyDeathEffect(hitEnemy);
            hitEnemy.respawnTimer = hitEnemy.type === "boss" ? 14 : hitEnemy.type === "armored" ? 9 : 6;
            playerScoreRef.current += hitEnemy.scoreReward;
            playerCoinsRef.current += hitEnemy.coinReward;
          }
          drop.active = false;
          drop.mesh.visible = false;
          continue;
        }
        if (ny <= 0.06) {
          spawnAcidSplash(nx, 0.12, nz, 4);
          spawnAcidPuddle(nx, nz, drop.damage * 1.45);
          drop.active = false;
          drop.mesh.visible = false;
          continue;
        }
        if (!canOccupy(nx, nz, 0.16)) {
          spawnAcidSplash(drop.x, Math.max(0.25, ny), drop.z, 4);
          spawnAcidPuddle(drop.x, drop.z, drop.damage * 1.3);
          drop.active = false;
          drop.mesh.visible = false;
          continue;
        }
        drop.x = nx;
        drop.y = ny;
        drop.z = nz;
        drop.mesh.position.set(nx, ny, nz);
        if (drop.life <= 0) {
          drop.active = false;
          drop.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_ACID_PUDDLES; i++) {
        const pud = acidPuddlePool[i];
        if (!pud.active) continue;
        pud.timer -= dt;
        const pulse = 1 + Math.sin(now * 0.012 + i) * 0.04;
        pud.mesh.scale.setScalar(pud.radius * pulse);
        for (const en of enemies) {
          if (!en.alive) continue;
          const dist = Math.hypot(en.x - pud.x, en.z - pud.z);
          if (dist <= pud.radius + 0.55) {
            en.acidTimer = Math.max(en.acidTimer, 1.5);
            en.hp -= pud.dps * dt;
            if (en.hp <= 0) {
              en.alive = false;
              en.group.visible = false;
              spawnEnemyDeathEffect(en);
              en.respawnTimer = en.type === "boss" ? 14 : en.type === "armored" ? 9 : 6;
              playerScoreRef.current += en.scoreReward;
              playerCoinsRef.current += en.coinReward;
            }
          }
        }
        if (pud.timer <= 0) {
          pud.active = false;
          pud.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_ACID_SPLASHES; i++) {
        const spl = acidSplashPool[i];
        if (!spl.active) continue;
        spl.timer -= dt;
        spl.vy -= 15 * dt;
        spl.mesh.position.x += spl.vx * dt;
        spl.mesh.position.y = Math.max(0.04, spl.mesh.position.y + spl.vy * dt);
        spl.mesh.position.z += spl.vz * dt;
        const lifeRatio = Math.max(0, spl.timer) / spl.maxTime;
        spl.mesh.scale.setScalar(spl.baseScale * lifeRatio);
        if (spl.timer <= 0) {
          spl.active = false;
          spl.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_GRENADES; i++) {
        const g = grenadePool[i];
        if (!g.active) continue;
        g.fuse -= dt;
        g.vy -= 18.5 * dt;
        const nx = g.x + g.vx * dt;
        const nz = g.z + g.vz * dt;
        if (canOccupy(nx, nz, 0.25)) {
          g.x = nx;
          g.z = nz;
        } else {
          g.vx *= -0.45;
          g.vz *= -0.45;
        }
        g.y += g.vy * dt;
        if (g.y <= 0.18) {
          g.y = 0.18;
          g.vy = Math.abs(g.vy) * 0.38;
          g.vx *= 0.65;
          g.vz *= 0.65;
        }
        g.mesh.position.set(g.x, g.y, g.z);
        g.mesh.rotation.x += dt * 9;
        if (g.fuse <= 0) {
          g.active = false;
          g.mesh.visible = false;
          detonateGrenade(g.x, g.y, g.z);
        }
      }
      for (let i = 0; i < MAX_EXPLOSIONS; i++) {
        const exp = explosionPool[i];
        if (!exp.active) continue;
        exp.timer -= dt;
        const progress = 1 - Math.max(0, exp.timer) / exp.maxTime;
        const s = 0.4 + progress * 0.9;
        exp.mesh.scale.set(s, s, s);
        if (exp.timer <= 0) {
          exp.active = false;
          exp.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_BULLET_HOLES; i++) {
        const bh = bulletHolePool[i];
        if (!bh.active) continue;
        bh.timer -= dt;
        if (bh.timer <= 0) {
          bh.active = false;
          bh.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_SMOKE_PARTICLES; i++) {
        const sp = smokeParticlePool[i];
        if (!sp.active) continue;
        sp.timer -= dt;
        const lifeRatio = Math.max(0, sp.timer) / sp.maxTime;
        const age = 1 - lifeRatio;
        sp.mesh.position.x += sp.vx * dt * (0.4 + lifeRatio * 0.6);
        sp.mesh.position.y += sp.vy * dt * (0.35 + lifeRatio * 0.65);
        sp.mesh.position.z += sp.vz * dt * (0.4 + lifeRatio * 0.6);
        sp.mesh.rotation.y += dt * 0.7;
        const sc = sp.baseScale * (1 + age * 1.55);
        sp.mesh.scale.setScalar(sc);
        if (sp.timer <= 0) {
          sp.active = false;
          sp.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_SPARK_PARTICLES; i++) {
        const sk = sparkParticlePool[i];
        if (!sk.active) continue;
        sk.timer -= dt;
        sk.vy -= 14 * dt;
        sk.mesh.position.x += sk.vx * dt;
        sk.mesh.position.y += sk.vy * dt;
        sk.mesh.position.z += sk.vz * dt;
        const lifeRatio = Math.max(0, sk.timer) / sk.maxTime;
        sk.mesh.scale.setScalar(Math.max(0.15, lifeRatio));
        if (sk.timer <= 0) {
          sk.active = false;
          sk.mesh.visible = false;
        }
      }
      for (let i = 0; i < MAX_DEATH_PARTICLES; i++) {
        const dp = deathParticlePool[i];
        if (!dp.active) continue;
        dp.timer -= dt;
        const lifeRatio = Math.max(0, dp.timer) / dp.maxTime;
        if (dp.gravity > 0) {
          dp.vy -= dp.gravity * dt;
          dp.mesh.position.x += dp.vx * dt;
          dp.mesh.position.y += dp.vy * dt;
          dp.mesh.position.z += dp.vz * dt;
          if (dp.kind === "sparks") {
            tmpLookTarget.set(
              dp.mesh.position.x + dp.vx,
              dp.mesh.position.y + dp.vy,
              dp.mesh.position.z + dp.vz
            );
            dp.mesh.lookAt(tmpLookTarget);
          } else {
            dp.mesh.rotation.x += dp.rx * dt;
            dp.mesh.rotation.y += dp.ry * dt;
            dp.mesh.rotation.z += dp.rz * dt;
          }
          const floorY = dp.kind === "pixel" ? 0.11 * dp.baseScale : 0.06;
          if (dp.mesh.position.y <= floorY) {
            dp.mesh.position.y = floorY;
            if (Math.abs(dp.vy) > 0.7 && dp.bounce > 0) {
              dp.vy = Math.abs(dp.vy) * dp.bounce;
              dp.vx *= 0.68;
              dp.vz *= 0.68;
            } else {
              dp.vy = 0;
              dp.vx *= 0.82;
              dp.vz *= 0.82;
              dp.rx = 0;
              dp.ry = 0;
              dp.rz = 0;
            }
          }
        }
        if (dp.kind === "fireworks" || dp.kind === "sparks") {
          const pulse = dp.kind === "fireworks" ? 0.75 + Math.sin(dp.timer * 26) * 0.25 : 1;
          dp.mesh.scale.setScalar(dp.baseScale * (0.35 + lifeRatio * 0.65) * pulse);
        } else if (dp.kind === "pixel" && lifeRatio < 0.35) {
          dp.mesh.scale.setScalar(dp.baseScale * (lifeRatio / 0.35));
        }
        if (dp.timer <= 0) {
          dp.active = false;
          dp.mesh.visible = false;
        }
      }
      const jx = joyVecRef.current.x;
      const jy = joyVecRef.current.y;
      const moveMag = Math.min(1, Math.hypot(jx, jy));
      if (moveMag > 0.04) {
        const medkitMult = medkitUseTimerRef.current > 0 ? MEDKIT_SLOW_FACTOR : 1;
        const stimMult = stimActiveTimerRef.current > 0 ? STIMULANT_SPEED_MULT : 1;
        const speedMultiplier = medkitMult * stimMult;
        const speed = 9.2 * moveMag * speedMultiplier;
        const forwardX = -Math.sin(player.yaw);
        const forwardZ = -Math.cos(player.yaw);
        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);
        const vx = (forwardX * -jy + rightX * jx) * speed * dt;
        const vz = (forwardZ * -jy + rightZ * jx) * speed * dt;
        if (canOccupy(player.x + vx, player.z)) {
          player.x += vx;
        }
        if (canOccupy(player.x, player.z + vz)) {
          player.z += vz;
        }
        player.bobPhase += dt * 10.5 * moveMag * speedMultiplier;
      } else {
        player.bobPhase = 0;
      }
      if (jumpRequestedRef.current || controlModeRef.current === "pc" && isJumpHeldRef.current) {
        jumpRequestedRef.current = false;
        if (player.isGrounded) {
          player.vy = JUMP_VELOCITY;
          player.isGrounded = false;
        }
      }
      if (!player.isGrounded || player.y > BASE_EYE_HEIGHT) {
        player.vy -= GRAVITY * dt;
        player.y += player.vy * dt;
        if (player.y <= BASE_EYE_HEIGHT) {
          player.y = BASE_EYE_HEIGHT;
          player.vy = 0;
          player.isGrounded = true;
        }
      }
      let hasLock = false;
      const isMouseRotating = lookPointerId !== null || isRmbHeld || isToggleAimEngaged || getPointerLockEl() === canvas;
      if (autoAimRef.current && !isMouseRotating) {
        let bestTarget = null;
        let bestAngleDist = 0.34;
        const camForward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
        for (const en of enemies) {
          if (!en.alive) continue;
          const toEnX = en.x - player.x;
          const toEnZ = en.z - player.z;
          const dist = Math.hypot(toEnX, toEnZ);
          if (dist < 1.2 || dist > 44) continue;
          const dirX = toEnX / dist;
          const dirZ = toEnZ / dist;
          const dot = camForward.x * dirX + camForward.z * dirZ;
          const angle = Math.acos(THREE.MathUtils.clamp(dot, -1, 1));
          if (angle < bestAngleDist) {
            bestAngleDist = angle;
            bestTarget = en;
          }
        }
        if (bestTarget) {
          hasLock = true;
          const dx = bestTarget.x - player.x;
          const dz = bestTarget.z - player.z;
          const horizDist = Math.hypot(dx, dz) || 1;
          const targetYaw = Math.atan2(-dx, -dz);
          const aimHeight = bestTarget.type === "boss" ? 2.15 : bestTarget.type === "armored" ? 1.65 : 1.4;
          const targetPitch = THREE.MathUtils.clamp(
            Math.atan2(aimHeight - player.y, horizDist),
            -0.65,
            0.65
          );
          let yawDiff = targetYaw - player.yaw;
          while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
          while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
          const assistRate = Math.min(1, dt * 8.5);
          player.yaw += yawDiff * assistRate;
          player.pitch += (targetPitch - player.pitch) * assistRate;
        }
      }
      const bobY = player.isGrounded ? Math.sin(player.bobPhase) * 0.055 : 0;
      camera.position.set(player.x, player.y + bobY, player.z);
      camera.rotation.y = player.yaw;
      camera.rotation.x = player.pitch;
      player.fireCooldown = Math.max(0, player.fireCooldown - dt);
      const wantsAutoFire = isFiringHeldRef.current && player.fireCooldown <= 0;
      if ((fireRequestedRef.current || wantsAutoFire) && player.fireCooldown <= 0) {
        fireRequestedRef.current = false;
        performFire();
      } else {
        fireRequestedRef.current = false;
      }
      player.recoil = Math.max(0, player.recoil - dt * 0.65);
      const reloadTilt = reloadTimerRef.current > 0 ? Math.sin((1 - reloadTimerRef.current / Math.max(0.1, reloadDurationRef.current)) * Math.PI) : 0;
      weaponGroup.position.set(
        0.28 + Math.cos(player.bobPhase * 0.5) * 0.012 - reloadTilt * 0.05,
        -0.24 + Math.abs(Math.sin(player.bobPhase * 0.5)) * -0.012 + player.recoil * 0.25 - reloadTilt * 0.14,
        -0.35 + player.recoil
      );
      weaponGroup.rotation.x = player.recoil * 1.4 - reloadTilt * 0.55;
      weaponGroup.rotation.z = reloadTilt * 0.42;
      if (player.muzzleTimer > 0) {
        player.muzzleTimer -= dt;
        muzzleFlash.visible = player.muzzleTimer > 0;
        if (player.muzzleTimer <= 0) {
          muzzlePointLight.intensity = 0;
        }
      } else {
        muzzlePointLight.intensity = 0;
      }
      if (player.tracerTimer > 0) {
        player.tracerTimer -= dt;
        tracerLine.visible = player.tracerTimer > 0;
      }
      let activeCount = 0;
      for (const en of enemies) {
        if (!en.alive) {
          en.respawnTimer -= dt;
          if (en.respawnTimer <= 0) {
            en.alive = true;
            en.hp = en.maxHp;
            en.acidTimer = 0;
            en.acidTickTimer = 0;
            en.x = en.homeX;
            en.z = en.homeZ;
            en.group.position.set(en.x, 0, en.z);
            en.group.visible = true;
          }
          continue;
        }
        activeCount++;
        const bodyMat = en.bodyMesh.material;
        if (en.acidTimer > 0) {
          en.acidTimer = Math.max(0, en.acidTimer - dt);
          en.acidTickTimer -= dt;
          if (en.acidTickTimer <= 0) {
            en.acidTickTimer = 0.35;
            const dotDmg = 0.45 + upgradesRef.current.damage * 0.2;
            en.hp -= dotDmg;
            if (Math.random() < 0.45) {
              spawnAcidSplash(en.x, 1.1, en.z, 2);
            }
            if (en.hp <= 0) {
              en.alive = false;
              en.group.visible = false;
              spawnEnemyDeathEffect(en);
              en.respawnTimer = en.type === "boss" ? 14 : en.type === "armored" ? 9 : 6;
              playerScoreRef.current += en.scoreReward;
              playerCoinsRef.current += en.coinReward;
              continue;
            }
          }
        }
        if (en.hitFlash > 0) {
          en.hitFlash -= dt;
          bodyMat.color.setHex(16777215);
          bodyMat.emissive.setHex(0);
          bodyMat.emissiveIntensity = 0;
        } else if (en.acidTimer > 0) {
          bodyMat.color.setHex(2278750);
          bodyMat.emissive.setHex(1483594);
          bodyMat.emissiveIntensity = 0.65;
        } else {
          bodyMat.color.setHex(en.baseColor);
          bodyMat.emissive.setHex(0);
          bodyMat.emissiveIntensity = 0;
        }
        const dx = player.x - en.x;
        const dz = player.z - en.z;
        const distToPlayer = Math.hypot(dx, dz);
        const stopRadius = en.type === "boss" ? 3.3 : 2.6;
        if (distToPlayer < 24 && distToPlayer > stopRadius) {
          const dirX = dx / distToPlayer;
          const dirZ = dz / distToPlayer;
          const step = en.speed * dt;
          if (canOccupy(en.x + dirX * step, en.z, 0.55)) en.x += dirX * step;
          if (canOccupy(en.x, en.z + dirZ * step, 0.55)) en.z += dirZ * step;
          en.group.rotation.y = Math.atan2(dirX, dirZ);
        } else if (distToPlayer >= 24) {
          en.patrolAngle += dt * 0.65;
          const targetX = en.homeX + Math.cos(en.patrolAngle) * 2.4;
          const targetZ = en.homeZ + Math.sin(en.patrolAngle) * 2.4;
          const pdx = targetX - en.x;
          const pdz = targetZ - en.z;
          const plen = Math.hypot(pdx, pdz) || 1;
          const step = en.speed * 0.6 * dt;
          if (canOccupy(en.x + pdx / plen * step, en.z, 0.55)) en.x += pdx / plen * step;
          if (canOccupy(en.x, en.z + pdz / plen * step, 0.55)) en.z += pdz / plen * step;
          en.group.rotation.y = Math.atan2(pdx, pdz);
        } else {
          en.group.rotation.y = Math.atan2(dx, dz);
          en.attackCooldown -= dt;
          if (en.attackCooldown <= 0) {
            en.attackCooldown = en.type === "boss" ? 1.45 : 1.6;
            const armorMitigation = Math.max(0.45, 1 - upgradesRef.current.armor * 0.13);
            let incomingDmg = Math.max(4, Math.round(en.damage * armorMitigation));
            if (playerShieldRef.current > 0) {
              const absorbed = Math.min(playerShieldRef.current, Math.ceil(incomingDmg * 0.75));
              playerShieldRef.current -= absorbed;
              incomingDmg -= absorbed;
            }
            playerHealthRef.current = Math.max(0, playerHealthRef.current - incomingDmg);
            triggerDamageFlash(180);
            if (playerHealthRef.current <= 0) {
              playerHealthRef.current = 0;
              if (document.pointerLockElement === canvas) {
                document.exitPointerLock?.();
              }
              isFiringHeldRef.current = false;
              firePointerIdRef.current = null;
              joyPointerIdRef.current = null;
              joyVecRef.current = { x: 0, y: 0 };
              setJoyKnob({ x: 0, y: 0 });
              setHudHealth(0);
              setHudShield(playerShieldRef.current);
              setIsPaused(false);
              setIsShopOpen(false);
              setIsDead(true);
            }
          }
        }
        const walkSwing = Math.sin(now * 8e-3 + en.patrolAngle) * 0.35;
        en.leftArm.rotation.x = walkSwing;
        en.rightArm.rotation.x = -walkSwing;
        en.group.position.set(en.x, 0, en.z);
      }
      renderer.render(scene, camera);
      if (now - lastHudSync > 65) {
        lastHudSync = now;
        setHudScore(playerScoreRef.current);
        setHudCoins(playerCoinsRef.current);
        setHudEnemies(activeCount);
        setHudHealth(playerHealthRef.current);
        setHudShield(playerShieldRef.current);
        setHudMedkits(medkitsRef.current);
        setHudGrenades(grenadesRef.current);
        setHudStimulants(stimulantsRef.current);
        setHudMagAmmo({ ...magAmmoRef.current });
        setHudReserveAmmo(reserveAmmoRef.current);
        setReloadProgress(
          reloadTimerRef.current > 0 ? Math.min(1, 1 - reloadTimerRef.current / Math.max(0.1, reloadDurationRef.current)) : 0
        );
        setStimTimerHud(stimActiveTimerRef.current);
        setAutoAimLocked(hasLock);
        setMedkitProgress(
          medkitUseTimerRef.current > 0 ? Math.min(1, 1 - medkitUseTimerRef.current / MEDKIT_USE_DURATION) : 0
        );
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      document.removeEventListener("mozpointerlockchange", onPointerLockChange);
      document.removeEventListener("webkitpointerlockchange", onPointerLockChange);
      document.removeEventListener("pointerlockerror", onPointerLockError);
      document.removeEventListener("mozpointerlockerror", onPointerLockError);
      document.removeEventListener("mousemove", onMouseMoveGlobal);
      document.removeEventListener("mousedown", onMouseDownGlobal);
      document.removeEventListener("contextmenu", onContextMenu, true);
      window.removeEventListener("mouseup", onMouseUpGlobal);
      window.removeEventListener("blur", onWindowBlurLook);
      canvas.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("lostpointercapture", onPointerUp);
      renderer.dispose();
    };
  }, [playAmmoSound, playShootSound]);
  const JOY_RADIUS = 38;
  const updateJoystickFromEvent = (clientX, clientY, el) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(dist, JOY_RADIUS);
    const angle = Math.atan2(rawDy, rawDx);
    const kx = Math.cos(angle) * clampedDist;
    const ky = Math.sin(angle) * clampedDist;
    setJoyKnob({ x: kx, y: ky });
    joyVecRef.current = {
      x: kx / JOY_RADIUS,
      y: ky / JOY_RADIUS
    };
  };
  const handleJoyDown = (e) => {
    e.stopPropagation();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateJoystickFromEvent(e.clientX, e.clientY, e.currentTarget);
  };
  const handleJoyMove = (e) => {
    if (e.pointerId !== joyPointerIdRef.current) return;
    updateJoystickFromEvent(e.clientX, e.clientY, e.currentTarget);
  };
  const handleJoyUp = (e) => {
    if (e.pointerId !== joyPointerIdRef.current) return;
    joyPointerIdRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    joyVecRef.current = { x: 0, y: 0 };
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      dir: DIR,
      lang: LANG,
      className: "sh-root text-foreground select-none font-sans",
      style: { "--sh-ui": uiAuto },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "sh-stage", children: [
          /* @__PURE__ */ jsx(
            "canvas",
            {
              ref: canvasRef,
              role: "img",
              "aria-label": "Трёхмерный аркадный шутер от первого лица с деревней, лесом и противниками",
              style: {
                imageRendering: graphicsMode === "pixel" ? "pixelated" : "auto"
              },
              className: "block w-full h-full touch-none cursor-crosshair"
            }
          ),
          !isPaused && !isShopOpen && !isSettingsOpen && !isDead && /* @__PURE__ */ jsxs("div", { className: "sh-bottom", onPointerDown: (e) => e.stopPropagation(), children: [
            /* @__PURE__ */ jsx("div", { className: "sh-weapons", children: [["rifle", "Винтовка", true], ["blaster", "Бластер", true], ["ak47", "АК-47", ak47Unlocked], ["acid", "Кисломёт", acidUnlocked]].map(([id, label, unlocked]) => /* @__PURE__ */ jsx("button", {
              type: "button",
              "aria-label": label,
              className: "sh-weapon-btn" + (weaponType === id ? " is-active" : "") + (unlocked ? "" : " is-locked"),
              onClick: () => {
                if (unlocked) {
                  setWeaponType(id);
                } else {
                  setIsPaused(false);
                  setIsShopOpen(true);
                }
              },
              children: label + (unlocked ? "" : " 🔒")
            }, id)) }),
            /* @__PURE__ */ jsxs("div", { className: "sh-stats", children: [
              /* @__PURE__ */ jsxs("span", { children: ["Очки ", fmt(hudScore, 0)] }),
              /* @__PURE__ */ jsxs("span", { children: ["Враги ", fmt(hudEnemies, 0)] }),
              /* @__PURE__ */ jsxs("span", { children: ["Броня ", fmt(hudShield, 0), "/", fmt(MAX_SHIELD_ARMOR, 0)] })
            ] })
          ] }),
          damageFlash && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 border-4 border-rose-500/80 bg-rose-500/15" }),
          medkitProgress > 0 && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 border-4 border-emerald-500/60 bg-emerald-500/10" }),
          stimTimerHud > 0 && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-0 border-4 border-sky-400/60 bg-sky-400/10" }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                transform: `scale(${hudScaleFactor})`,
                transformOrigin: "top left",
                width: `calc((100% - 24px) / ${hudScaleFactor})`,
                right: "auto"
              },
              className: "absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none transition-transform duration-150",
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2 pointer-events-auto flex-wrap", children: [
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      variant: isPaused ? "default" : "secondary",
                      size: "sm",
                      disabled: isDead,
                      "aria-label": isPaused ? "Продолжить игру" : "Пауза",
                      onClick: handleTogglePause,
                      className: "border border-border shadow-sm gap-1.5",
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: isPaused ? "play_arrow" : "pause" }),
                        /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: isPaused ? "Продолжить" : "Пауза" })
                      ]
                    }
                  ),
                  (() => {
                    const maxHp = getMaxHealth(upgrades.armor);
                    const hpRatio = maxHp > 0 ? Math.max(0, Math.min(1, hudHealth / maxHp)) : 0;
                    const isLowHp = hpRatio <= 0.3;
                    const isMidHp = hpRatio > 0.3 && hpRatio <= 0.6;
                    return /* @__PURE__ */ jsxs(
                      "div",
                      {
                        role: "status",
                        "aria-label": `Здоровье игрока: ${Math.round(hudHealth)} из ${maxHp}`,
                        className: `flex items-center gap-2 px-2.5 py-1 rounded-md border bg-card/95 backdrop-blur-[2px] shadow-md ${isLowHp ? "border-rose-500/85 ring-1 ring-rose-500/40" : isMidHp ? "border-amber-500/65" : "border-emerald-500/55"}`,
                        children: [
                          /* @__PURE__ */ jsx(
                            "span",
                            {
                              className: `material-icons !text-lg sm:!text-xl leading-none ${isLowHp ? "text-rose-500 animate-pulse" : isMidHp ? "text-amber-500" : "text-emerald-500"}`,
                              children: "favorite"
                            }
                          ),
                          /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-0.5 min-w-[82px] sm:min-w-[108px]", children: [
                            /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-2 leading-none", children: [
                              /* @__PURE__ */ jsx(
                                "span",
                                {
                                  className: `text-sm sm:text-base font-extrabold tabular-nums tracking-tight ${isLowHp ? "text-rose-500" : isMidHp ? "text-amber-600 dark:text-amber-400" : "text-foreground"}`,
                                  children: fmt(hudHealth, 0)
                                }
                              ),
                              /* @__PURE__ */ jsxs("span", { className: "text-[10px] sm:text-[11px] font-semibold text-muted-foreground tabular-nums", children: [
                                "/",
                                fmt(maxHp, 0),
                                " HP"
                              ] })
                            ] }),
                            /* @__PURE__ */ jsx(
                              Progress,
                              {
                                value: hpRatio * 100,
                                className: "h-2 bg-muted",
                                indicatorClassName: isLowHp ? "bg-rose-500" : isMidHp ? "bg-amber-500" : "bg-emerald-500"
                              }
                            )
                          ] })
                        ]
                      }
                    );
                  })(),
                  /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "border border-border/80 bg-card/90 text-foreground gap-1", children: [
                    /* @__PURE__ */ jsx("span", { className: "material-icons !text-sm text-amber-500", children: "payments" }),
                    /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fmt(hudCoins, 0) })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    Badge,
                    {
                      variant: "secondary",
                      className: `border bg-card/90 text-foreground gap-1 ${hudMagAmmo[weaponType] === 0 ? "border-rose-500/70 text-rose-600" : "border-border/80"}`,
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "material-icons !text-sm text-amber-600", children: "apps" }),
                        /* @__PURE__ */ jsxs("span", { className: "tabular-nums font-semibold", children: [
                          fmt(hudMagAmmo[weaponType], 0),
                          "/",
                          fmt(WEAPON_MAG_SIZES[weaponType], 0)
                        ] }),
                        /* @__PURE__ */ jsxs("span", { className: "text-muted-foreground tabular-nums", children: [
                          "(",
                          fmt(hudReserveAmmo, 0),
                          ")"
                        ] })
                      ]
                    }
                  ),
                  ammoPickupBanner && /* @__PURE__ */ jsxs(Badge, { variant: "default", className: "gap-1 shadow-sm", children: [
                    /* @__PURE__ */ jsx("span", { className: "material-icons !text-sm", children: "inventory_2" }),
                    /* @__PURE__ */ jsx("span", { children: ammoPickupBanner })
                  ] }),
                  hudShield > 0 && /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "border border-sky-500/40 bg-card/90 text-foreground gap-1", children: [
                    /* @__PURE__ */ jsx("span", { className: "material-icons !text-sm text-sky-500", children: "shield" }),
                    /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fmt(hudShield, 0) })
                  ] }),
                  stimTimerHud > 0 && /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "border border-amber-500/40 bg-card/90 text-foreground gap-1", children: [
                    /* @__PURE__ */ jsx("span", { className: "material-icons !text-sm text-amber-500", children: "bolt" }),
                    /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: fmt(stimTimerHud, 1, "с") })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2 pointer-events-auto", children: [
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      variant: isSettingsOpen ? "default" : "secondary",
                      size: "sm",
                      disabled: isDead,
                      "aria-label": "Настройки графики и камеры",
                      onClick: handleToggleSettings,
                      className: "border border-border shadow-sm gap-1.5",
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "settings" }),
                        /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Настройки" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      variant: isShopOpen ? "default" : "secondary",
                      size: "sm",
                      disabled: isDead,
                      "aria-label": "Магазин улучшений",
                      onClick: handleToggleShop,
                      className: "border border-border shadow-sm gap-1.5",
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "storefront" }),
                        /* @__PURE__ */ jsx("span", { children: "Магазин" })
                      ]
                    }
                  )
                ] })
              ]
            }
          ),
          !isPaused && !isShopOpen && !isSettingsOpen && !isDead && /* @__PURE__ */ jsxs("div", { className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center", children: [
            /* @__PURE__ */ jsxs("div", { className: "relative flex items-center justify-center", children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    transform: `scale(${(hitMarker ? 1.25 : 1) * hudScaleFactor})`
                  },
                  className: `w-5 h-5 rounded-full border-2 transition-transform duration-75 ${hitMarker ? "border-rose-500" : autoAimLocked ? "border-emerald-500" : "border-slate-900/75"}`
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  className: `absolute w-1.5 h-1.5 rounded-full ${hitMarker ? "bg-rose-500" : autoAimLocked ? "bg-emerald-500" : "bg-amber-500"}`
                }
              )
            ] }),
            autoAim && /* @__PURE__ */ jsx("div", { className: "mt-2 px-1.5 py-0.5 rounded bg-card/80 border border-border text-[10px] font-medium text-muted-foreground", children: autoAimLocked ? "Автоприцел: цель захвачена" : "Автоприцел активен" }),
            reloadProgress > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-4 w-44 bg-card/95 border border-border rounded-md px-2.5 py-1.5 shadow-md flex flex-col gap-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[11px] font-medium text-foreground", children: [
                /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx("span", { className: "material-icons !text-xs text-amber-600", children: "autorenew" }),
                  /* @__PURE__ */ jsx("span", { children: "Перезарядка..." })
                ] }),
                /* @__PURE__ */ jsx("span", { className: "tabular-nums text-muted-foreground", children: fmtPct(reloadProgress, 0) })
              ] }),
              /* @__PURE__ */ jsx(Progress, { value: reloadProgress * 100, className: "h-1.5" })
            ] }),
            reloadProgress === 0 && hudMagAmmo[weaponType] === 0 && /* @__PURE__ */ jsx("div", { className: "mt-3 px-2 py-0.5 rounded bg-rose-600/90 text-white text-[11px] font-semibold shadow-sm", children: hudReserveAmmo > 0 ? "Магазин пуст · Нажмите [R]" : "Нет патронов · Ищите в домах или магазине" }),
            medkitProgress > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-5 w-44 bg-card/95 border border-border rounded-md px-2.5 py-1.5 shadow-md flex flex-col gap-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[11px] font-medium text-foreground", children: [
                /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx("span", { className: "material-icons !text-xs text-emerald-600", children: "medical_services" }),
                  /* @__PURE__ */ jsx("span", { children: "Аптечка (замедление)" })
                ] }),
                /* @__PURE__ */ jsx("span", { className: "tabular-nums text-muted-foreground", children: fmt(Math.max(0, MEDKIT_USE_DURATION * (1 - medkitProgress)), 1, "с") })
              ] }),
              /* @__PURE__ */ jsx(Progress, { value: medkitProgress * 100, className: "h-1.5" })
            ] })
          ] }),
          isDead && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-30 bg-rose-950/80 backdrop-blur-[3px] flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-card border border-destructive/60 rounded-lg p-5 w-full max-w-xs flex flex-col items-center gap-3 text-center shadow-xl", children: [
            /* @__PURE__ */ jsx("div", { className: "w-11 h-11 rounded-full bg-destructive/15 border border-destructive/40 flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "material-icons text-destructive !text-2xl", children: "dangerous" }) }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-base font-bold text-destructive uppercase tracking-wide", children: "Вы погибли" }),
              /* @__PURE__ */ jsxs("p", { className: "text-xs text-muted-foreground", children: [
                "Здоровье опустилось до нуля. Набрано очков:",
                " ",
                /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground tabular-nums", children: fmt(hudScore, 0) })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 w-full pt-1", children: [
              /* @__PURE__ */ jsxs(
                Button,
                {
                  type: "button",
                  variant: "destructive",
                  className: "flex-1 gap-1.5",
                  onClick: handleRespawn,
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "replay" }),
                    /* @__PURE__ */ jsx("span", { children: "Возродиться" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                Button,
                {
                  type: "button",
                  variant: "outline",
                  className: "flex-1 gap-1.5",
                  onClick: handleReset,
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "refresh" }),
                    /* @__PURE__ */ jsx("span", { children: "Заново" })
                  ]
                }
              )
            ] })
          ] }) }),
          isPaused && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-10 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-card border border-border rounded-lg p-5 w-full max-w-xs flex flex-col items-center gap-3 text-center shadow-lg", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-muted flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "material-icons text-foreground", children: "pause_circle" }) }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-base font-semibold text-foreground", children: "Игра на паузе" }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "Бой приостановлен. Продолжите игру или откройте магазин улучшений." })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 w-full pt-1", children: [
              /* @__PURE__ */ jsxs(Button, { type: "button", className: "flex-1 gap-1.5", onClick: () => setIsPaused(false), children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "play_arrow" }),
                /* @__PURE__ */ jsx("span", { children: "Продолжить" })
              ] }),
              /* @__PURE__ */ jsxs(Button, { type: "button", variant: "outline", className: "flex-1 gap-1.5", onClick: handleToggleShop, children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "storefront" }),
                /* @__PURE__ */ jsx("span", { children: "Магазин" })
              ] })
            ] })
          ] }) }),
          isSettingsOpen && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-10 bg-slate-950/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto", children: /* @__PURE__ */ jsxs("div", { className: "bg-card border border-border rounded-lg p-4 w-full max-w-sm flex flex-col gap-3.5 shadow-lg my-auto", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-border pb-2.5", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons text-primary !text-lg", children: "settings" }),
                /* @__PURE__ */ jsx("h2", { className: "text-sm sm:text-base font-semibold text-foreground", children: "Настройки игры" })
              ] }),
              /* @__PURE__ */ jsx(
                Button,
                {
                  type: "button",
                  variant: "ghost",
                  size: "icon",
                  "aria-label": "Закрыть настройки",
                  onClick: () => setIsSettingsOpen(false),
                  className: "h-7 w-7",
                  children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "close" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsxs(
                ToggleGroup,
                {
                  dir: DIR,
                  type: "single",
                  label: "Режим управления",
                  value: controlMode,
                  onValueChange: (v) => {
                    if (v === "touch" || v === "pc") {
                      setControlMode(v);
                      if (v === "touch") {
                        if (graphicsMode === "realistic") {
                          setGraphicsMode("vector");
                        }
                        if (document.pointerLockElement === canvasRef.current) {
                          document.exitPointerLock?.();
                        }
                      }
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "touch", children: "Сенсор / Джойстик" }),
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "pc", children: "ПК (Клавиатура + Мышь)" })
                  ]
                }
              ),
              controlMode === "pc" && /* @__PURE__ */ jsxs("div", { className: "p-2.5 rounded-md bg-muted/60 border border-border text-[11px] text-muted-foreground space-y-2", children: [
                /* @__PURE__ */ jsxs(
                  ToggleGroup,
                  {
                    dir: DIR,
                    type: "single",
                    label: "Способ обзора и закрепления мыши",
                    value: pcMouseLookMode,
                    onValueChange: (v) => {
                      if (v === "toggle" || v === "free" || v === "rmb") {
                        setPcMouseLookMode(v);
                        setIsMouseLookActive(false);
                        if (document.pointerLockElement === canvasRef.current) {
                          document.exitPointerLock?.();
                        }
                      }
                    },
                    children: [
                      /* @__PURE__ */ jsx(ToggleGroupItem, { value: "toggle", children: "Переключатель (ЛКМ / C)" }),
                      /* @__PURE__ */ jsx(ToggleGroupItem, { value: "free", children: "Свободный (без зажатия)" }),
                      /* @__PURE__ */ jsx(ToggleGroupItem, { value: "rmb", children: "Зажатие ПКМ" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "space-y-0.5 pt-0.5", children: [
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground", children: "WASD / Стрелки" }),
                    " — движение ·",
                    " ",
                    /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground", children: "Пробел (удерживать)" }),
                    " — непрерывные прыжки"
                  ] }),
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground", children: pcMouseLookMode === "toggle" ? "ЛКМ по экрану или [C]" : pcMouseLookMode === "free" ? "Движение курсора по экрану" : "Зажать ПКМ" }),
                    " ",
                    "— обзор · ",
                    /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground", children: "ЛКМ" }),
                    " — огонь ·",
                    " ",
                    /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground", children: "B" }),
                    " — магазин"
                  ] })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsxs(
                ToggleGroup,
                {
                  dir: DIR,
                  type: "single",
                  label: "Режим графики",
                  value: graphicsMode,
                  onValueChange: (v) => {
                    if (v === "vector" || v === "pixel") {
                      setGraphicsMode(v);
                    } else if (v === "realistic" && controlMode === "pc") {
                      setGraphicsMode("realistic");
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "vector", children: "Векторная" }),
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "pixel", children: "Пиксельная" }),
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "realistic", disabled: controlMode !== "pc", children: controlMode === "pc" ? "Реалистичный" : "Реалистичный 🔒 (ПК)" })
                  ]
                }
              ),
              controlMode !== "pc" ? /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-muted-foreground flex items-center gap-1", children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons !text-xs", children: "lock" }),
                /* @__PURE__ */ jsx("span", { children: "Режим «Реалистичный» с динамическими тенями и текстурами доступен только при выборе управления «ПК»." })
              ] }) : graphicsMode === "realistic" ? /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1", children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons !text-xs", children: "hd" }),
                /* @__PURE__ */ jsx("span", { children: "Активны динамические тени от солнца и детализированные текстуры поверхностей." })
              ] }) : null
            ] }),
            graphicsMode === "pixel" && /* @__PURE__ */ jsx("div", { className: "p-2.5 rounded-md bg-muted/60 border border-border", children: /* @__PURE__ */ jsx(
              Slider,
              {
                dir: DIR,
                label: "Разрешение пикселей",
                value: [pixelResolution],
                onValueChange: ([v]) => setPixelResolution(v),
                min: 2,
                max: 10,
                step: 1,
                formatValue: (v) => `${Math.max(80, Math.round(640 / v))}×${Math.max(45, Math.round(360 / v))}`
              }
            ) }),
            graphicsMode === "realistic" && /* @__PURE__ */ jsxs("div", { className: "p-2.5 rounded-md bg-muted/60 border border-border flex flex-col gap-2.5", children: [
              /* @__PURE__ */ jsxs("div", { className: "text-[11px] font-semibold text-foreground flex items-center gap-1", children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons !text-xs text-primary", children: "tune" }),
                /* @__PURE__ */ jsx("span", { children: "Детализация графики и спецэффекты" })
              ] }),
              /* @__PURE__ */ jsxs(
                ToggleGroup,
                {
                  dir: DIR,
                  type: "single",
                  label: "Качество теней",
                  value: realisticSettings.shadowQuality,
                  onValueChange: (v) => {
                    if (v === "low" || v === "medium" || v === "high") {
                      setRealisticSettings((prev) => ({ ...prev, shadowQuality: v }));
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "low", children: "Низкое" }),
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "medium", children: "Среднее" }),
                    /* @__PURE__ */ jsx(ToggleGroupItem, { value: "high", children: "Высокое" })
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                Slider,
                {
                  dir: DIR,
                  label: "Плотность тумана",
                  value: [realisticSettings.fogDensity],
                  onValueChange: ([v]) => setRealisticSettings((prev) => ({ ...prev, fogDensity: v })),
                  min: 0,
                  max: 100,
                  step: 5,
                  formatValue: (v) => fmtPct(v / 100, 0)
                }
              ),
              /* @__PURE__ */ jsx(
                Slider,
                {
                  dir: DIR,
                  label: "Блики и отражения",
                  value: [realisticSettings.specularBloom],
                  onValueChange: ([v]) => setRealisticSettings((prev) => ({ ...prev, specularBloom: v })),
                  min: 0,
                  max: 100,
                  step: 5,
                  formatValue: (v) => fmtPct(v / 100, 0)
                }
              ),
              /* @__PURE__ */ jsx(
                Slider,
                {
                  dir: DIR,
                  label: "Дальность прорисовки",
                  value: [realisticSettings.drawDistance],
                  onValueChange: ([v]) => setRealisticSettings((prev) => ({ ...prev, drawDistance: v })),
                  min: 90,
                  max: 260,
                  step: 10,
                  formatValue: (v) => `${v} м`
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2 pt-0.5", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1.5 bg-background/60 border border-border rounded px-2 py-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-foreground", children: "Свет выстрелов" }),
                  /* @__PURE__ */ jsx(
                    Switch,
                    {
                      checked: realisticSettings.muzzleLighting,
                      onCheckedChange: (checked) => setRealisticSettings((prev) => ({ ...prev, muzzleLighting: checked })),
                      "aria-label": "Освещение от выстрелов"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1.5 bg-background/60 border border-border rounded px-2 py-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-foreground", children: "Следы от пуль" }),
                  /* @__PURE__ */ jsx(
                    Switch,
                    {
                      checked: realisticSettings.bulletImpacts,
                      onCheckedChange: (checked) => setRealisticSettings((prev) => ({ ...prev, bulletImpacts: checked })),
                      "aria-label": "Следы от пуль на стенах"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1.5 bg-background/60 border border-border rounded px-2 py-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-foreground", children: "Дым гранат" }),
                  /* @__PURE__ */ jsx(
                    Switch,
                    {
                      checked: realisticSettings.grenadeSmoke,
                      onCheckedChange: (checked) => setRealisticSettings((prev) => ({ ...prev, grenadeSmoke: checked })),
                      "aria-label": "Дым от взрывов гранат"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1.5 bg-background/60 border border-border rounded px-2 py-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-foreground", children: "Вспышки и искры" }),
                  /* @__PURE__ */ jsx(
                    Switch,
                    {
                      checked: realisticSettings.muzzleSparks,
                      onCheckedChange: (checked) => setRealisticSettings((prev) => ({ ...prev, muzzleSparks: checked })),
                      "aria-label": "Вспышки и искры выстрелов"
                    }
                  )
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              Slider,
              {
                dir: DIR,
                label: "Чувствительность камеры",
                value: [sensitivity],
                onValueChange: ([v]) => setSensitivity(v),
                min: 10,
                max: 100,
                step: 5,
                formatValue: (v) => fmtPct(v / 100, 0)
              }
            ),
            /* @__PURE__ */ jsx(
              Slider,
              {
                dir: DIR,
                label: "Поле зрения (FOV)",
                value: [fov],
                onValueChange: ([v]) => setFov(v),
                min: 50,
                max: 100,
                step: 5,
                formatValue: (v) => `${v}°`
              }
            ),
            /* @__PURE__ */ jsxs(
              ToggleGroup,
              {
                dir: DIR,
                type: "single",
                label: "Размер интерфейса",
                value: hudScale,
                onValueChange: (v) => {
                  if (v === "compact" || v === "normal" || v === "large") setHudScale(v);
                },
                children: [
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "compact", children: "Малый" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "normal", children: "Средний" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "large", children: "Крупный" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              ToggleGroup,
              {
                dir: DIR,
                type: "single",
                label: "Эффект смерти врага",
                value: deathEffect,
                onValueChange: (v) => {
                  if (v === "blood" || v === "fireworks" || v === "sparks" || v === "pixel" || v === "none") {
                    setDeathEffect(v);
                  }
                },
                children: [
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "blood", children: "Кровь" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "fireworks", children: "Салют" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "sparks", children: "Искры" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "pixel", children: "Пиксели" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "none", children: "Выкл" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 pt-0.5", children: [
              /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsx("div", { className: "text-xs font-medium text-foreground", children: "Автоприцел" }),
                /* @__PURE__ */ jsx("div", { className: "text-[11px] text-muted-foreground", children: "Плавная наводка на ближайшую цель в секторе обзора" })
              ] }),
              /* @__PURE__ */ jsx(
                Switch,
                {
                  checked: autoAim,
                  onCheckedChange: setAutoAim,
                  "aria-label": "Переключить автоприцел"
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "flex items-center justify-end pt-1", children: /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", onClick: () => setIsSettingsOpen(false), children: "Готово" }) })
          ] }) }),
          isShopOpen && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-10 bg-slate-950/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto", children: /* @__PURE__ */ jsxs("div", { className: "bg-card border border-border rounded-lg p-4 w-full max-w-md flex flex-col gap-3 shadow-lg my-auto", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-border pb-2.5", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "material-icons text-primary !text-lg", children: "storefront" }),
                /* @__PURE__ */ jsx("h2", { className: "text-sm sm:text-base font-semibold text-foreground", children: "Магазин улучшений" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "gap-1 tabular-nums", children: [
                  /* @__PURE__ */ jsx("span", { className: "material-icons !text-sm text-amber-500", children: "payments" }),
                  /* @__PURE__ */ jsx("span", { children: fmt(hudCoins, 0) })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    variant: "ghost",
                    size: "icon",
                    "aria-label": "Закрыть магазин",
                    onClick: () => setIsShopOpen(false),
                    className: "h-7 w-7",
                    children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "close" })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 p-2.5 rounded-md bg-muted/60 border border-border", children: [
              /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-xs sm:text-sm font-semibold text-foreground truncate", children: "Автомат Калашникова 47" }),
                  /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-[10px] px-1.5 py-0", children: "АК-47" })
                ] }),
                /* @__PURE__ */ jsx("p", { className: "text-[11px] text-muted-foreground leading-snug", children: "Автоматический огонь, высокий урон 7.62 мм" })
              ] }),
              /* @__PURE__ */ jsx(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: ak47Unlocked ? weaponType === "ak47" ? "secondary" : "outline" : "default",
                  disabled: !ak47Unlocked && hudCoins < UPGRADE_COSTS.ak47,
                  onClick: handleUnlockAk47,
                  className: "shrink-0 text-xs",
                  children: ak47Unlocked ? weaponType === "ak47" ? "Выбран" : "Взять" : `${fmt(UPGRADE_COSTS.ak47, 0)} монет`
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 p-2.5 rounded-md bg-emerald-500/10 border border-emerald-500/35", children: [
              /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-xs sm:text-sm font-semibold text-foreground truncate", children: "Кисломёт" }),
                  /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-[10px] px-1.5 py-0 border-emerald-500/50 text-emerald-600 dark:text-emerald-400", children: "Коррозия" })
                ] }),
                /* @__PURE__ */ jsx("p", { className: "text-[11px] text-muted-foreground leading-snug", children: "Стреляет струёй кислоты, создаёт лужи и отравляет врагов" })
              ] }),
              /* @__PURE__ */ jsx(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: acidUnlocked ? weaponType === "acid" ? "secondary" : "outline" : "default",
                  disabled: !acidUnlocked && hudCoins < UPGRADE_COSTS.acid,
                  onClick: handleUnlockAcid,
                  className: "shrink-0 text-xs",
                  children: acidUnlocked ? weaponType === "acid" ? "Выбран" : "Взять" : `${fmt(UPGRADE_COSTS.acid, 0)} монет`
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Урон оружия (",
                    upgrades.damage,
                    "/",
                    MAX_UPGRADE_LEVEL,
                    ")"
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-muted-foreground", children: [
                    "+",
                    fmt(upgrades.damage * 35, 0),
                    "% к силе выстрела"
                  ] })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    size: "sm",
                    variant: "outline",
                    disabled: upgrades.damage >= MAX_UPGRADE_LEVEL || hudCoins < UPGRADE_COSTS.damage[upgrades.damage],
                    onClick: () => handleBuyUpgrade("damage"),
                    className: "shrink-0 text-xs tabular-nums",
                    children: upgrades.damage >= MAX_UPGRADE_LEVEL ? "Макс." : fmt(UPGRADE_COSTS.damage[upgrades.damage], 0)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Скорострельность (",
                    upgrades.fireRate,
                    "/",
                    MAX_UPGRADE_LEVEL,
                    ")"
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "text-[11px] text-muted-foreground", children: "Быстрее перезарядка затвора" })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    size: "sm",
                    variant: "outline",
                    disabled: upgrades.fireRate >= MAX_UPGRADE_LEVEL || hudCoins < UPGRADE_COSTS.fireRate[upgrades.fireRate],
                    onClick: () => handleBuyUpgrade("fireRate"),
                    className: "shrink-0 text-xs tabular-nums",
                    children: upgrades.fireRate >= MAX_UPGRADE_LEVEL ? "Макс." : fmt(UPGRADE_COSTS.fireRate[upgrades.fireRate], 0)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Бронежилет (",
                    upgrades.armor,
                    "/",
                    MAX_UPGRADE_LEVEL,
                    ")"
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-muted-foreground", children: [
                    "Макс. здоровье ",
                    fmt(getMaxHealth(upgrades.armor), 0)
                  ] })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    size: "sm",
                    variant: "outline",
                    disabled: upgrades.armor >= MAX_UPGRADE_LEVEL || hudCoins < UPGRADE_COSTS.armor[upgrades.armor],
                    onClick: () => handleBuyUpgrade("armor"),
                    className: "shrink-0 text-xs tabular-nums",
                    children: upgrades.armor >= MAX_UPGRADE_LEVEL ? "Макс." : fmt(UPGRADE_COSTS.armor[upgrades.armor], 0)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Аптечка (+",
                    fmt(MEDKIT_HEAL_AMOUNT, 0),
                    " HP)"
                  ] }),
                  /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "text-[10px] px-1.5 py-0 tabular-nums", children: [
                    fmt(hudMedkits, 0),
                    "/",
                    fmt(MAX_MEDKIT_STACK, 0)
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-muted-foreground leading-tight", children: [
                  "Применяется ",
                  fmt(MEDKIT_USE_DURATION, 1, "с"),
                  " со снижением скорости"
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 pt-0.5", children: [
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      size: "sm",
                      variant: "outline",
                      disabled: hudMedkits + 1 > MAX_MEDKIT_STACK || hudCoins < UPGRADE_COSTS.medkitSingle,
                      onClick: () => handleBuyMedkits(1),
                      className: "flex-1 text-xs tabular-nums h-7 px-2",
                      children: [
                        "1 шт · ",
                        fmt(UPGRADE_COSTS.medkitSingle, 0)
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      size: "sm",
                      variant: "default",
                      disabled: hudMedkits + 2 > MAX_MEDKIT_STACK || hudCoins < UPGRADE_COSTS.medkitDouble,
                      onClick: () => handleBuyMedkits(2),
                      className: "flex-1 text-xs tabular-nums h-7 px-2",
                      children: [
                        "2 шт · ",
                        fmt(UPGRADE_COSTS.medkitDouble, 0)
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Граната (",
                    fmt(hudGrenades, 0),
                    "/",
                    fmt(MAX_GRENADE_STACK, 0),
                    ")"
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-muted-foreground", children: [
                    "Взрыв по площади ",
                    fmt(GRENADE_RADIUS, 1, "м")
                  ] })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    size: "sm",
                    variant: "outline",
                    disabled: hudGrenades >= MAX_GRENADE_STACK || hudCoins < UPGRADE_COSTS.grenade,
                    onClick: handleBuyGrenade,
                    className: "shrink-0 text-xs tabular-nums",
                    children: hudGrenades >= MAX_GRENADE_STACK ? "Макс." : fmt(UPGRADE_COSTS.grenade, 0)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Броня +",
                    fmt(BODY_ARMOR_GAIN, 0),
                    " (",
                    fmt(hudShield, 0),
                    "/",
                    fmt(MAX_SHIELD_ARMOR, 0),
                    ")"
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "text-[11px] text-muted-foreground", children: "Поглощает 75% урона от атак" })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    size: "sm",
                    variant: "outline",
                    disabled: hudShield >= MAX_SHIELD_ARMOR || hudCoins < UPGRADE_COSTS.bodyArmor,
                    onClick: handleBuyBodyArmor,
                    className: "shrink-0 text-xs tabular-nums",
                    children: hudShield >= MAX_SHIELD_ARMOR ? "Макс." : fmt(UPGRADE_COSTS.bodyArmor, 0)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "text-xs font-medium text-foreground", children: [
                    "Стимулятор скорости (",
                    fmt(hudStimulants, 0),
                    "/",
                    fmt(MAX_STIMULANT_STACK, 0),
                    ")"
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-muted-foreground", children: [
                    "Ускоряет бег на +48% в течение ",
                    fmt(STIMULANT_DURATION, 0, "с")
                  ] })
                ] }),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    size: "sm",
                    variant: "outline",
                    disabled: hudStimulants >= MAX_STIMULANT_STACK || hudCoins < UPGRADE_COSTS.stimulant,
                    onClick: handleBuyStimulant,
                    className: "shrink-0 text-xs tabular-nums",
                    children: hudStimulants >= MAX_STIMULANT_STACK ? "Макс." : fmt(UPGRADE_COSTS.stimulant, 0)
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-col justify-between gap-2 p-2.5 rounded-md border border-border bg-background/60", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-1", children: [
                  /* @__PURE__ */ jsx("div", { className: "text-xs font-medium text-foreground", children: "Патроны в запас" }),
                  /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "text-[10px] px-1.5 py-0 tabular-nums", children: [
                    fmt(hudReserveAmmo, 0),
                    "/",
                    fmt(MAX_RESERVE_AMMO, 0)
                  ] })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "text-[11px] text-muted-foreground leading-tight", children: "Боекомплект для всех видов оружия" }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 pt-0.5", children: [
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      size: "sm",
                      variant: "outline",
                      disabled: hudReserveAmmo >= MAX_RESERVE_AMMO || hudCoins < UPGRADE_COSTS.ammoPack,
                      onClick: () => handleBuyAmmo("small"),
                      className: "flex-1 text-xs tabular-nums h-7 px-2",
                      children: [
                        "+",
                        fmt(AMMO_PACK_SMALL, 0),
                        " · ",
                        fmt(UPGRADE_COSTS.ammoPack, 0)
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      size: "sm",
                      variant: "default",
                      disabled: hudReserveAmmo >= MAX_RESERVE_AMMO || hudCoins < UPGRADE_COSTS.ammoLargePack,
                      onClick: () => handleBuyAmmo("large"),
                      className: "flex-1 text-xs tabular-nums h-7 px-2",
                      children: [
                        "+",
                        fmt(AMMO_PACK_LARGE, 0),
                        " · ",
                        fmt(UPGRADE_COSTS.ammoLargePack, 0)
                      ]
                    }
                  )
                ] })
              ] })
            ] })
          ] }) }),
          controlMode === "touch" ? /* @__PURE__ */ jsxs(
            "div",
            {
              "data-joystick": "true",
              role: "slider",
              tabIndex: 0,
              "aria-label": "Джойстик передвижения",
              "aria-valuemin": -100,
              "aria-valuemax": 100,
              "aria-valuenow": Math.round(-joyKnob.y),
              onPointerDown: handleJoyDown,
              onPointerMove: handleJoyMove,
              onPointerUp: handleJoyUp,
              onPointerCancel: handleJoyUp,
              style: {
                transform: `scale(${hudScaleFactor})`,
                transformOrigin: "bottom left"
              },
              className: "absolute bottom-4 start-4 z-10 w-24 h-24 rounded-full bg-slate-900/35 border-2 border-white/75 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing transition-transform duration-150",
              children: [
                /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-2 rounded-full border border-white/30" }),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      transform: `translate3d(${joyKnob.x}px, ${joyKnob.y}px, 0)`
                    },
                    className: "pointer-events-none w-10 h-10 rounded-full bg-white/90 border border-slate-900/40"
                  }
                )
              ]
            }
          ) : !isPaused && !isShopOpen && !isSettingsOpen && !isDead && /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                transform: `scale(${hudScaleFactor})`,
                transformOrigin: "bottom left"
              },
              className: "absolute bottom-4 start-4 z-10 flex flex-col gap-1.5 bg-card/90 backdrop-blur-[2px] border border-border rounded-md px-2.5 py-2 text-[11px] text-foreground shadow-sm transition-transform duration-150",
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                  /* @__PURE__ */ jsxs(
                    Button,
                    {
                      type: "button",
                      size: "sm",
                      variant: pcMouseLookMode === "free" || isPointerLocked || isMouseLookActive ? "default" : "outline",
                      onClick: () => {
                        if (pcMouseLookMode === "free") {
                          setPcMouseLookMode("toggle");
                        } else if (pcMouseLookMode === "rmb") {
                          setPcMouseLookMode("toggle");
                          handleToggleMouseLook();
                        } else {
                          handleToggleMouseLook();
                        }
                      },
                      className: "h-6 px-2 text-[11px] gap-1",
                      children: [
                        /* @__PURE__ */ jsx("span", { className: "material-icons !text-xs", children: pcMouseLookMode === "free" ? "360" : isPointerLocked || isMouseLookActive ? "lock" : "lock_open" }),
                        /* @__PURE__ */ jsx("span", { children: pcMouseLookMode === "free" ? "Свободный обзор" : isPointerLocked ? "Курсор закреплён [C]" : isMouseLookActive ? "Обзор активен [C]" : "Закрепить мышь [C]" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    Button,
                    {
                      type: "button",
                      size: "sm",
                      variant: "ghost",
                      onClick: () => setPcMouseLookMode(
                        (prev) => prev === "toggle" ? "free" : prev === "free" ? "rmb" : "toggle"
                      ),
                      className: "h-6 px-1.5 text-[10px] text-muted-foreground",
                      children: pcMouseLookMode === "toggle" ? "Режим: Переключатель" : pcMouseLookMode === "free" ? "Режим: Без зажатия" : "Режим: Зажатие ПКМ"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx("div", { className: "text-[10px] text-muted-foreground", children: "WASD: шаг · [R]: перезарядка · Пробел: прыжок · ЛКМ: огонь · [1] Аптечка · [2] Граната · [3] Стимулятор" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                transform: `scale(${hudScaleFactor})`,
                transformOrigin: "bottom right"
              },
              className: "absolute bottom-4 end-4 z-10 flex items-end gap-2 transition-transform duration-150",
              children: [
                /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                  /* @__PURE__ */ jsx(
                    Button,
                    {
                      type: "button",
                      variant: reloadProgress > 0 ? "default" : hudMagAmmo[weaponType] === 0 && hudReserveAmmo > 0 ? "destructive" : "secondary",
                      size: "icon",
                      "aria-label": "Перезарядить оружие",
                      disabled: isPaused || isShopOpen || isSettingsOpen || isDead || reloadProgress > 0 || hudMagAmmo[weaponType] >= WEAPON_MAG_SIZES[weaponType] || hudReserveAmmo <= 0,
                      onClick: handleReload,
                      className: "h-10 w-10 rounded-full border-2 border-white/80 shadow-md",
                      children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "autorenew" })
                    }
                  ),
                  controlMode === "pc" && /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 rounded bg-slate-900/85 text-white text-[9px] font-bold leading-tight", children: "R" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                  /* @__PURE__ */ jsx(
                    Button,
                    {
                      type: "button",
                      variant: stimTimerHud > 0 ? "default" : "secondary",
                      size: "icon",
                      "aria-label": `Использовать стимулятор скорости (осталось ${hudStimulants})`,
                      disabled: isPaused || isShopOpen || isSettingsOpen || isDead || hudStimulants <= 0 || stimTimerHud > 0,
                      onClick: handleUseStimulant,
                      className: "h-10 w-10 rounded-full border-2 border-white/80 shadow-md",
                      children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base text-amber-500", children: "bolt" })
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-card border border-border text-[10px] font-bold text-foreground flex items-center justify-center tabular-nums shadow-sm", children: fmt(hudStimulants, 0) }),
                  controlMode === "pc" && /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 rounded bg-slate-900/85 text-white text-[9px] font-bold leading-tight", children: "E/3" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                  /* @__PURE__ */ jsx(
                    Button,
                    {
                      type: "button",
                      variant: "secondary",
                      size: "icon",
                      "aria-label": `Бросить гранату (осталось ${hudGrenades})`,
                      disabled: isPaused || isShopOpen || isSettingsOpen || isDead || hudGrenades <= 0,
                      onClick: handleThrowGrenade,
                      className: "h-10 w-10 rounded-full border-2 border-white/80 shadow-md",
                      children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base text-orange-600", children: "local_fire_department" })
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-card border border-border text-[10px] font-bold text-foreground flex items-center justify-center tabular-nums shadow-sm", children: fmt(hudGrenades, 0) }),
                  controlMode === "pc" && /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 rounded bg-slate-900/85 text-white text-[9px] font-bold leading-tight", children: "G/2" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                  /* @__PURE__ */ jsx(
                    Button,
                    {
                      type: "button",
                      variant: medkitProgress > 0 ? "default" : "secondary",
                      size: "icon",
                      "aria-label": `Использовать аптечку (осталось ${hudMedkits})`,
                      disabled: isPaused || isShopOpen || isSettingsOpen || isDead || hudMedkits <= 0 || medkitProgress > 0 || hudHealth >= getMaxHealth(upgrades.armor),
                      onClick: handleUseMedkit,
                      className: "h-10 w-10 rounded-full border-2 border-white/80 shadow-md",
                      children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base text-emerald-600", children: "medical_services" })
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-card border border-border text-[10px] font-bold text-foreground flex items-center justify-center tabular-nums shadow-sm", children: fmt(hudMedkits, 0) }),
                  controlMode === "pc" && /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 rounded bg-slate-900/85 text-white text-[9px] font-bold leading-tight", children: "H/1" })
                ] }),
                controlMode === "pc" && /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    variant: "secondary",
                    size: "icon",
                    "aria-label": "Прыжок (удерживайте Пробел)",
                    disabled: isPaused || isShopOpen || isSettingsOpen || isDead,
                    onPointerDown: () => {
                      isJumpHeldRef.current = true;
                      handleJump();
                    },
                    onPointerUp: () => {
                      isJumpHeldRef.current = false;
                    },
                    onPointerLeave: () => {
                      isJumpHeldRef.current = false;
                    },
                    onPointerCancel: () => {
                      isJumpHeldRef.current = false;
                    },
                    className: "h-10 w-10 rounded-full border-2 border-white/80 shadow-md",
                    children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "arrow_upward" })
                  }
                ),
                controlMode === "touch" && /* @__PURE__ */ jsx(
                  Button,
                  {
                    type: "button",
                    variant: "destructive",
                    size: "lg",
                    "aria-label": weaponType === "ak47" ? "Автоматический огонь АК-47" : "Выстрел",
                    disabled: isPaused || isShopOpen || isSettingsOpen || isDead,
                    onPointerDown: (e) => {
                      e.stopPropagation();
                      if (firePointerIdRef.current !== null) return;
                      firePointerIdRef.current = e.pointerId;
                      try {
                        e.currentTarget.setPointerCapture(e.pointerId);
                      } catch {
                      }
                      isFiringHeldRef.current = true;
                      triggerFire();
                    },
                    onPointerUp: (e) => {
                      if (e.pointerId !== firePointerIdRef.current) return;
                      firePointerIdRef.current = null;
                      isFiringHeldRef.current = false;
                      try {
                        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                          e.currentTarget.releasePointerCapture(e.pointerId);
                        }
                      } catch {
                      }
                    },
                    onPointerCancel: (e) => {
                      if (e.pointerId !== firePointerIdRef.current) return;
                      firePointerIdRef.current = null;
                      isFiringHeldRef.current = false;
                    },
                    onLostPointerCapture: () => {
                      firePointerIdRef.current = null;
                      isFiringHeldRef.current = false;
                    },
                    className: "h-14 w-14 rounded-full p-0 border-2 border-white/80 touch-none select-none shadow-md active:scale-95",
                    children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-lg", children: "my_location" })
                  }
                )
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "sh-hide", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-0.5 min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground font-medium leading-tight text-center w-full", children: "Очки" }),
            /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-foreground tabular-nums leading-tight text-center w-full", children: fmt(hudScore, 0) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-0.5 min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground font-medium leading-tight text-center w-full", children: "Враги" }),
            /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-foreground tabular-nums leading-tight text-center w-full", children: fmt(hudEnemies, 0) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-0.5 min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground font-medium leading-tight text-center w-full", children: "Броня" }),
            /* @__PURE__ */ jsxs("span", { className: "text-sm font-medium text-foreground tabular-nums leading-tight text-center w-full", children: [
              fmt(hudShield, 0),
              " / ",
              fmt(MAX_SHIELD_ARMOR, 0)
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-0.5 min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground font-medium leading-tight text-center w-full", children: "Здоровье" }),
            /* @__PURE__ */ jsxs("span", { className: "text-sm font-medium text-foreground tabular-nums leading-tight text-center w-full", children: [
              fmt(hudHealth, 0),
              " / ",
              fmt(getMaxHealth(upgrades.armor), 0)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "sh-hide", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-end gap-4", children: [
            /* @__PURE__ */ jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsx(
              Slider,
              {
                dir: DIR,
                label: "Поле зрения (FOV)",
                value: [fov],
                onValueChange: ([v]) => setFov(v),
                min: 50,
                max: 100,
                step: 5,
                formatValue: (v) => `${v}°`
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-end gap-1.5 shrink-0 pb-0.5", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-foreground leading-none", children: "Автоприцел" }),
              /* @__PURE__ */ jsx(
                Switch,
                {
                  checked: autoAim,
                  onCheckedChange: setAutoAim,
                  "aria-label": "Переключить автоприцел"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-end gap-3", children: [
            /* @__PURE__ */ jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxs(
              ToggleGroup,
              {
                dir: DIR,
                type: "single",
                label: "Оружие",
                value: weaponType,
                onValueChange: (v) => {
                  if (v === "rifle" || v === "blaster") {
                    setWeaponType(v);
                  } else if (v === "ak47") {
                    if (ak47Unlocked) {
                      setWeaponType("ak47");
                    } else {
                      setIsPaused(false);
                      setIsShopOpen(true);
                    }
                  } else if (v === "acid") {
                    if (acidUnlocked) {
                      setWeaponType("acid");
                    } else {
                      setIsPaused(false);
                      setIsShopOpen(true);
                    }
                  }
                },
                children: [
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "rifle", children: "Винтовка" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "blaster", children: "Бластер" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "ak47", children: ak47Unlocked ? "АК-47" : "АК-47 🔒" }),
                  /* @__PURE__ */ jsx(ToggleGroupItem, { value: "acid", children: acidUnlocked ? "Кисломёт" : "Кисломёт 🔒" })
                ]
              }
            ) }),
            /* @__PURE__ */ jsx(
              Button,
              {
                type: "button",
                variant: "outline",
                size: "icon",
                "aria-label": "Сбросить игру",
                onClick: handleReset,
                className: "shrink-0",
                children: /* @__PURE__ */ jsx("span", { className: "material-icons !text-base", children: "refresh" })
              }
            )
          ] })
        ] })
      ]
    }
  );
}

window.__WIDGET_ID__ = "gencode_widget_v3_hydrogen";
window.__WIDGET_VERSION__ = "gencode.widget.v3.20260915";
const ENGAGEMENT_LOGGING_LIB_VERSION = "1";
const MAX_CAD_LEN = 960;
let initialized = false;
let mountTime = 0;
let seqCounter = 0;
let ttfiRecorded = false;
let canvasTapCount = 0;
let glanceableLogged = false;
function getAllControls(root) {
  try {
    return Array.from(
      root.querySelectorAll(
        'input, select, textarea, button, [role="slider"], [role="radio"], [role="switch"], [role="combobox"], svg [class*="cursor-pointer"]'
      )
    );
  } catch {
    return [];
  }
}
function classifyControl(el) {
  try {
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute("role");
    const type = (el.getAttribute("type") || "").toLowerCase();
    const dataState = el.getAttribute("data-state");
    if (type === "range" || role === "slider") return "slider";
    if (tag === "select" || role === "combobox") return "select";
    if (role === "radio" || role === "switch" || type === "checkbox" || type === "radio" || dataState === "on" || dataState === "off" || dataState === "checked" || dataState === "unchecked") {
      return "toggle";
    }
    if (el.closest("svg") && (el.getAttribute("class") || "").includes("cursor-pointer")) return "hotspot";
    if (tag === "button") return "button";
    return "input";
  } catch {
    return "control";
  }
}
function initGenWidgetEngagementLogging(wid = typeof window !== "undefined" ? window.__WIDGET_ID__ ?? "" : "", version = typeof window !== "undefined" ? window.__WIDGET_VERSION__ ?? "" : "") {
  try {
    if (initialized || typeof window === "undefined") return;
    initialized = true;
    mountTime = performance.now();
    const sendSandboxLog = (action, kv) => {
      try {
        const parts = [
          `ver:${version}`,
          `tver:${ENGAGEMENT_LOGGING_LIB_VERSION}`
        ];
        for (const [k, v] of Object.entries(kv)) {
          if (k === "ver" || k === "tver") continue;
          if (v !== void 0 && v !== "") {
            const cleanVal = String(v).replace(/[,:]/g, "_").slice(0, 64);
            parts.push(`${k}:${cleanVal}`);
          }
        }
        const cad = parts.join(",").slice(0, MAX_CAD_LEN);
        const msg = {
          jsonrpc: "2.0",
          method: "log",
          params: { action, wid, cad },
          timestamp: Math.round(performance.now())
        };
        if (!window.__genwidget_beacons) window.__genwidget_beacons = [];
        window.__genwidget_beacons.push(msg);
        window.dispatchEvent(new CustomEvent("genwidget:log", { detail: msg }));
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(
            { jsonrpc: "2.0", method: "log", params: msg.params },
            "*"
          );
        }
      } catch {
      }
    };
    let mountLogged = false;
    let lastUserGestureTs = -1e4;
    let visibleStartMs = null;
    let accumulatedVisibleMs = 0;
    let isInViewport = true;
    const updateViewportState = (visible) => {
      try {
        isInViewport = visible;
        if (isInViewport && document.visibilityState !== "hidden") {
          if (visibleStartMs === null) visibleStartMs = performance.now();
        } else if (visibleStartMs !== null) {
          accumulatedVisibleMs += performance.now() - visibleStartMs;
          visibleStartMs = null;
        }
      } catch {
      }
    };
    window.addEventListener("message", (e) => {
      try {
        if (e.data && e.data.type === "HOST_VIEWPORT_STATE" && typeof e.data.inViewport === "boolean") {
          updateViewportState(e.data.inViewport);
        }
      } catch {
      }
    });
    const startGlanceableTimer = () => {
      try {
        const root = document.getElementById("root") || document.body;
        if (typeof IntersectionObserver !== "undefined" && root) {
          const io = new IntersectionObserver(
            (entries) => {
              try {
                for (const entry of entries) {
                  updateViewportState(entry.isIntersecting && entry.intersectionRect.height >= 180);
                }
              } catch {
              }
            },
            { threshold: [0, 0.05, 0.1, 0.15, 0.25, 0.5] }
          );
          io.observe(root);
        }
        if (isInViewport && visibleStartMs === null) {
          visibleStartMs = performance.now();
        }
        const checkDwell = setInterval(() => {
          try {
            if (glanceableLogged) {
              clearInterval(checkDwell);
              return;
            }
            const currentRun = isInViewport && document.visibilityState !== "hidden" && visibleStartMs !== null ? performance.now() - visibleStartMs : 0;
            const totalVisible = Math.round(accumulatedVisibleMs + currentRun);
            if (totalVisible >= 4e3) {
              glanceableLogged = true;
              clearInterval(checkDwell);
              sendSandboxLog("dwell", {
                milestone: "glanceable_4s",
                dwell_ms: totalVisible
              });
            }
          } catch {
            clearInterval(checkDwell);
          }
        }, 250);
      } catch {
      }
    };
    const inspectMount = () => {
      try {
        if (mountLogged) return;
        const root = document.getElementById("root");
        if (!root || root.children.length === 0) return;
        mountLogged = true;
        sendSandboxLog("mount", {});
        startGlanceableTimer();
      } catch {
      }
    };
    let mountObserver = null;
    if (typeof MutationObserver !== "undefined") {
      try {
        mountObserver = new MutationObserver(() => {
          try {
            inspectMount();
            if (mountLogged && mountObserver) mountObserver.disconnect();
          } catch {
          }
        });
        mountObserver.observe(document.documentElement, { childList: true, subtree: true });
      } catch {
      }
    }
    inspectMount();
    let sliderTimer = null;
    let activeSliderEl = null;
    const recordControlInteraction = (ctrlEl) => {
      try {
        inspectMount();
        const root = document.getElementById("root");
        if (!root) return;
        const controls = getAllControls(root);
        const idx = Math.max(0, controls.indexOf(ctrlEl));
        const ctrl = classifyControl(ctrlEl);
        seqCounter++;
        const now = performance.now();
        const dwellMs = Math.round(now - mountTime);
        const ttfiMs = !ttfiRecorded ? dwellMs : void 0;
        ttfiRecorded = true;
        sendSandboxLog("interact", {
          ctrl,
          idx,
          seq: seqCounter,
          ...ttfiMs !== void 0 ? { ttfi_ms: ttfiMs } : {},
          dwell_ms: dwellMs
        });
      } catch {
      }
    };
    const scheduleSliderInteraction = (ctrlEl) => {
      try {
        if (sliderTimer) clearTimeout(sliderTimer);
        sliderTimer = setTimeout(() => {
          try {
            recordControlInteraction(ctrlEl);
          } catch {
          }
        }, 180);
      } catch {
      }
    };
    if (typeof MutationObserver !== "undefined") {
      try {
        const radixSliderObserver = new MutationObserver((mutations) => {
          try {
            if (performance.now() - lastUserGestureTs > 1500) return;
            for (const m of mutations) {
              if (m.type === "attributes" && m.target instanceof Element && m.target.getAttribute("role") === "slider") {
                scheduleSliderInteraction(m.target);
                break;
              }
            }
          } catch {
          }
        });
        radixSliderObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["aria-valuenow"],
          subtree: true
        });
      } catch {
      }
    }
    document.addEventListener(
      "pointerdown",
      (e) => {
        try {
          lastUserGestureTs = performance.now();
          const rawTarget = e.target;
          const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement;
          if (!target || typeof target.closest !== "function") return;
          const sliderEl = target.closest('[role="slider"], input[type="range"]');
          if (sliderEl) activeSliderEl = sliderEl;
        } catch {
        }
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      "keydown",
      (e) => {
        try {
          lastUserGestureTs = performance.now();
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            const rawTarget = e.target;
            const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement;
            const numInput = target?.closest?.('input[type="number"]');
            if (numInput) scheduleSliderInteraction(numInput);
          }
        } catch {
        }
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      "pointerup",
      () => {
        try {
          if (activeSliderEl) {
            lastUserGestureTs = performance.now();
            const el = activeSliderEl;
            activeSliderEl = null;
            scheduleSliderInteraction(el);
          }
        } catch {
        }
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      "input",
      (e) => {
        try {
          lastUserGestureTs = performance.now();
          const rawTarget = e.target;
          const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement;
          if (!target || typeof target.closest !== "function") return;
          const ctrlEl = target.closest(
            'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea, [role="slider"]'
          );
          if (!ctrlEl) return;
          scheduleSliderInteraction(ctrlEl);
        } catch {
        }
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      "click",
      (e) => {
        try {
          lastUserGestureTs = performance.now();
          const rawTarget = e.target;
          const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement;
          if (!target || typeof target.closest !== "function") return;
          const ctrlEl = target.closest(
            'button, input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"], [role="radio"], [role="switch"], [role="combobox"], svg [class*="cursor-pointer"]'
          );
          if (ctrlEl) {
            recordControlInteraction(ctrlEl);
            return;
          }
          const root = document.getElementById("root") || document.body;
          if (!root) return;
          const mouseEvent = e;
          const rootRect = root.getBoundingClientRect();
          const hitChip = target.closest(".gc-badge") || Array.from(root.querySelectorAll(".pointer-events-none, .gc-badge")).find((el) => {
            try {
              const r = el.getBoundingClientRect();
              if (rootRect.width > 0 && rootRect.height > 0 && r.width >= rootRect.width * 0.85 && r.height >= rootRect.height * 0.85) {
                return false;
              }
              return r.width > 0 && mouseEvent.clientX >= r.left && mouseEvent.clientX <= r.right && mouseEvent.clientY >= r.top && mouseEvent.clientY <= r.bottom;
            } catch {
              return false;
            }
          });
          const isSvg = !!target.closest("svg");
          const isCanvas = !!target.closest("canvas");
          if (hitChip || isSvg || isCanvas) {
            let domMutated = false;
            let clickObserver = null;
            if (isSvg && !hitChip && typeof MutationObserver !== "undefined") {
              try {
                clickObserver = new MutationObserver(() => {
                  domMutated = true;
                });
                clickObserver.observe(root, {
                  childList: true,
                  subtree: true,
                  characterData: true,
                  attributes: true,
                  attributeFilter: [
                    "class",
                    "fill",
                    "stroke",
                    "opacity",
                    "aria-selected",
                    "aria-pressed",
                    "aria-expanded",
                    "data-state",
                    "data-active"
                  ]
                });
              } catch {
              }
            }
            setTimeout(() => {
              try {
                if (clickObserver) clickObserver.disconnect();
                if (domMutated && isSvg && !hitChip) {
                  seqCounter++;
                  const now = performance.now();
                  const dwellMs = Math.round(now - mountTime);
                  const ttfiMs = !ttfiRecorded ? dwellMs : void 0;
                  ttfiRecorded = true;
                  sendSandboxLog("interact", {
                    ctrl: "svg_node",
                    idx: 0,
                    seq: seqCounter,
                    ...ttfiMs !== void 0 ? { ttfi_ms: ttfiMs } : {},
                    dwell_ms: dwellMs
                  });
                } else if (canvasTapCount < 5) {
                  canvasTapCount++;
                  sendSandboxLog("canvas_tap", {
                    target: hitChip ? "chip" : isCanvas ? "canvas" : "svg",
                    tap_seq: canvasTapCount,
                    dwell_ms: Math.round(performance.now() - mountTime)
                  });
                }
              } catch {
              }
            }, 40);
          }
        } catch {
        }
      },
      { capture: true, passive: true }
    );
  } catch {
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsx(React__default.StrictMode, { children: /* @__PURE__ */ jsx(App, {}) })
);

