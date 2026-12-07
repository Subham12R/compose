/**
 * Usage snippets for primitives that ship as real components from
 * components/compose/<slug>.tsx. Shown on the site and installed alongside
 * the component by `compose-ui-cli add <slug>`.
 */
export const PRIMITIVE_USAGE: Record<string, string> = {
  "alert-dialog": `"use client";

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/compose/alert-dialog";

export function DeleteWorkspace() {
  return (
    <AlertDialog
      onOpenChange={(open, details) => {
        if (!open && details.returnValue === "confirm") {
          // delete the workspace
        }
      }}
    >
      <AlertDialogTrigger>Delete workspace</AlertDialogTrigger>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogTitle>Delete this workspace?</AlertDialogTitle>
        <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialogClose value="confirm" variant="primary">Delete</AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}`,
  command: `"use client";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/compose/command";

export function CommandPalette() {
  return (
    <Command onAction={(value) => console.log("run", value)}>
      <CommandInput aria-label="Search commands" placeholder="Type a command..." />
      <CommandEmpty>No matching commands</CommandEmpty>
      <CommandList>
        <CommandGroup>
          <CommandGroupLabel>Project</CommandGroupLabel>
          <CommandItem value="open">Open workbench</CommandItem>
          <CommandItem value="export">Export tokens</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}`,
  progress: `"use client";

import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/compose/progress";

export function BuildProgress({ value }: { value: number | null }) {
  return (
    <Progress value={value}>
      <div className="flex justify-between">
        <ProgressLabel>Bundle build</ProgressLabel>
        <ProgressValue />
      </div>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  );
}`,
  "context-menu": `"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/compose/context-menu";

export function FileContextMenu() {
  return (
    <ContextMenu onAction={(value) => console.log(value)}>
      <ContextMenuTrigger className="h-32 w-64">Right-click here</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem value="copy">Copy</ContextMenuItem>
        <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
        <ContextMenuItem value="delete" destructive>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}`,
  dialog: `"use client";

import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/compose/dialog";

export function EditProfileDialog() {
  return (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Change the name shown on your profile.</DialogDescription>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogClose variant="primary">Save changes</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
  drawer: `"use client";

import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/compose/drawer";

export function GoalDrawer() {
  return (
    <Drawer>
      <DrawerTrigger>Edit goal</DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent className="mx-auto max-w-[420px]">
        <DrawerTitle>Move goal</DrawerTitle>
        <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        <DrawerClose variant="primary" value="submit" className="mt-4">
          Set goal
        </DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}`,
  sheet: `"use client";

import {
  Sheet,
  SheetBackdrop,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/compose/sheet";

export function InspectorSheet() {
  return (
    <Sheet side="right">
      <SheetTrigger>Open inspector</SheetTrigger>
      <SheetBackdrop />
      <SheetContent className="flex flex-col justify-between pt-4">
        <div>
          <SheetTitle>Inspector</SheetTitle>
          <SheetDescription>Edit properties</SheetDescription>
        </div>
        <SheetClose variant="primary">Done</SheetClose>
      </SheetContent>
    </Sheet>
  );
}`,
  "dropdown-menu": `"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/compose/dropdown-menu";

export function AccountMenu() {
  return (
    <DropdownMenu onAction={(value) => console.log(value)}>
      <DropdownMenuTrigger>Account</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem value="profile" shortcut="mod+p">Profile</DropdownMenuItem>
        <DropdownMenuItem value="billing">Billing</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem value="sign-out" destructive>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`,
  "hover-card": `"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/compose/hover-card";

export function ProfileLink() {
  return (
    <HoverCard delay={150}>
      <HoverCardTrigger href="/u/composeui">@composeui</HoverCardTrigger>
      <HoverCardContent>
        <p className="text-xs font-semibold">ComposeUI</p>
        <p className="mt-0.5 text-[11px] text-zinc-500">Tactile components for Next.js.</p>
      </HoverCardContent>
    </HoverCard>
  );
}`,
  menubar: `"use client";

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/compose/menubar";

export function EditorMenubar() {
  return (
    <Menubar aria-label="Editor">
      <MenubarMenu onAction={(value) => console.log(value)}>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem value="new">New tab</MenubarItem>
          <MenubarItem value="save" shortcut="mod+s">Save</MenubarItem>
          <MenubarSeparator />
          <MenubarItem value="export">Export</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem value="undo">Undo</MenubarItem>
          <MenubarItem value="redo">Redo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}`,
  "navigation-menu": `"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/compose/navigation-menu";

export function DocsNav() {
  return (
    <NavigationMenu aria-label="Docs">
      <NavigationMenuList>
        <NavigationMenuItem value="guide">
          <NavigationMenuTrigger>Guide</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/docs">Getting started</NavigationMenuLink>
            <NavigationMenuLink href="/docs/theming">Theming</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}`,
  toast: `"use client";

import { Toaster, toast } from "@/components/compose/toast";

// Put <Toaster /> once in your root layout.
export function SaveButton() {
  return (
    <>
      <button
        type="button"
        onClick={() =>
          toast("Event scheduled", {
            description: "Friday, Dec 4 at 4:30 PM",
            action: { label: "Undo", onAction: () => console.log("undo") },
          })
        }
      >
        Schedule
      </button>
      <Toaster />
    </>
  );
}`,
  popover: `"use client";

import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/compose/popover";

export function DimensionsPopover() {
  return (
    <Popover>
      <PopoverTrigger>Dimensions</PopoverTrigger>
      <PopoverContent side="bottom" align="start">
        <PopoverTitle>Dimensions</PopoverTitle>
        <PopoverDescription>Set the layer's width and radius.</PopoverDescription>
        <PopoverClose className="mt-2">Done</PopoverClose>
      </PopoverContent>
    </Popover>
  );
}`,
  tooltip: `"use client";

import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "@/components/compose/tooltip";

export function CopyTooltip() {
  return (
    <Tooltip delay={200}>
      <TooltipTrigger className="bevel-btn rounded-[8px] px-3 py-1.5 text-xs">Copy</TooltipTrigger>
      <TooltipContent sideOffset={8}>
        Copy bevel token
        <TooltipArrow />
      </TooltipContent>
    </Tooltip>
  );
}`,
  "button-group": `"use client";

import { ButtonGroup, ButtonGroupItem } from "@/components/compose/button-group";

export function BranchAction() {
  return (
    <ButtonGroup defaultValue="merge" aria-label="Branch action" onValueChange={(value) => console.log(value)}>
      <ButtonGroupItem value="split">Split</ButtonGroupItem>
      <ButtonGroupItem value="merge">Merge</ButtonGroupItem>
      <ButtonGroupItem value="archive">Archive</ButtonGroupItem>
    </ButtonGroup>
  );
}`,
  checkbox: `"use client";

import { Checkbox } from "@/components/compose/checkbox";

export function AcceptTerms() {
  return (
    <label className="flex items-center gap-2 text-xs">
      <Checkbox name="terms" defaultChecked required />
      Accept design terms
    </label>
  );
}`,
  combobox: `"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/compose/combobox";

const frameworks = ["Next.js", "Remix", "Astro", "Vite", "SvelteKit"];

export function FrameworkPicker() {
  return (
    <Combobox name="framework" defaultValue="Next.js">
      <ComboboxLabel>Framework</ComboboxLabel>
      <ComboboxInput placeholder="Filter framework..." />
      <ComboboxContent>
        <ComboboxEmpty>No matches</ComboboxEmpty>
        <ComboboxList>
          {frameworks.map((item) => (
            <ComboboxItem key={item} value={item} label={item}>
              {item}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}`,
  field: `"use client";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/compose/field";

export function UsernameField() {
  return (
    <Field name="username" className="flex flex-col gap-1.5">
      <FieldLabel>Username</FieldLabel>
      <input
        required
        minLength={3}
        autoComplete="username"
        className="bevel-surface rounded-[9px] px-3 py-1.5 text-xs outline-none"
      />
      <FieldDescription>Your public handle.</FieldDescription>
      <FieldError match="tooShort">Minimum 3 characters</FieldError>
    </Field>
  );
}`,
  "input-group": `"use client";

import { Input, InputAddon, InputClear, InputGroup } from "@/components/compose/input-group";

export function DomainInput() {
  return (
    <InputGroup>
      <InputAddon>https://</InputAddon>
      <Input aria-label="Domain" defaultValue="composeui" />
      <InputClear aria-label="Clear">×</InputClear>
    </InputGroup>
  );
}`,
  "input-otp": `"use client";

import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/compose/input-otp";

export function VerifyCode() {
  return (
    <InputOTP maxLength={6} aria-label="Verification code" onValueCommit={(code) => console.log("verify", code)}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  );
}`,
  "native-select": `import { NativeSelect } from "@/components/compose/native-select";

export function ThemePreset() {
  return (
    <NativeSelect name="preset" defaultValue="monochrome" aria-label="Theme preset">
      <option value="monochrome">Monochrome Zinc</option>
      <option value="obsidian">Obsidian Dark</option>
      <option value="alabaster">Alabaster Light</option>
    </NativeSelect>
  );
}`,
  "radio-group": `"use client";

import { Radio, RadioCard, RadioGroup } from "@/components/compose/radio-group";

export function PlanPicker() {
  return (
    <RadioGroup name="plan" defaultValue="pro" aria-label="Plan tier">
      <RadioCard value="starter" hint="$0">Starter</RadioCard>
      <RadioCard value="pro" hint="$24">Pro</RadioCard>
      <RadioCard value="enterprise" hint="$99">Enterprise</RadioCard>
    </RadioGroup>
  );
}

// A bare radio, for your own layout:
// <Radio value="monthly" aria-label="Monthly" />`,
  select: `"use client";

import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger } from "@/components/compose/select";

const runtimes = ["Edge Runtime", "Node 24 LTS", "Bun 1.2", "Deno 2"];

export function RuntimeSelect() {
  return (
    <Select name="runtime" defaultValue="Node 24 LTS">
      <SelectLabel>Runtime</SelectLabel>
      <SelectTrigger />
      <SelectContent>
        {runtimes.map((rt) => (
          <SelectItem key={rt} value={rt}>
            {rt}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}`,
  textarea: `"use client";

import { Textarea } from "@/components/compose/textarea";

export function Notes() {
  return (
    <Textarea
      name="notes"
      autoResize
      maxLength={120}
      placeholder="Design notes..."
      className="max-h-40"
    />
  );
}`,
  toggle: `"use client";

import { Toggle } from "@/components/compose/toggle";

export function PinToggle() {
  return (
    <Toggle defaultPressed onPressedChange={(pressed) => console.log(pressed)}>
      Pin token
    </Toggle>
  );
}`,
  "toggle-group": `"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/compose/toggle-group";

export function FormatBar() {
  return (
    <ToggleGroup multiple defaultValue={["bold"]} aria-label="Text formatting">
      <ToggleGroupItem value="bold">B</ToggleGroupItem>
      <ToggleGroupItem value="italic">I</ToggleGroupItem>
      <ToggleGroupItem value="underline">U</ToggleGroupItem>
    </ToggleGroup>
  );
}`,
  pagination: `"use client";

import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@/components/compose/pagination";

export function PostsPagination() {
  return (
    <Pagination aria-label="Pagination" pageCount={12} getHref={(page) => \`?page=\${page}\`}>
      <PaginationList>
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Pagination>
  );
}`,
  "calendar": `"use client";

import { Calendar } from "@/components/compose/calendar";

export function ShipDate() {
  return (
    <Calendar
      defaultValue="2026-12-04"
      unavailable={{ weekday: [0, 6] }}
      onValueChange={(date) => console.log(date)}
    />
  );
}

// Ranges and two months:
// <Calendar mode="range" months={2} defaultValue={["2026-12-04", "2026-12-10"]} />`,
  "date-picker": `"use client";

import { CalendarHeader, CalendarMonth } from "@/components/compose/calendar";
import {
  DatePicker,
  DatePickerContent,
  DatePickerField,
  DatePickerFooter,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "@/components/compose/date-picker";

export function DueDate() {
  return (
    <DatePicker name="due" defaultValue="2026-12-12" closeOnSelect>
      <DatePickerField>
        <DatePickerInput aria-label="Due date" />
        <DatePickerTrigger />
      </DatePickerField>
      <DatePickerContent>
        <CalendarHeader />
        <CalendarMonth />
        <DatePickerFooter>
          <span>Quick</span>
          <DatePickerPreset value="2026-12-04">Dec 4</DatePickerPreset>
        </DatePickerFooter>
      </DatePickerContent>
    </DatePicker>
  );
}`,
  "range-picker": `"use client";

import { RangePicker } from "@/components/compose/range-picker";

export function StayDates() {
  return (
    <RangePicker
      name="stay"
      defaultValue={["2026-12-04", "2026-12-10"]}
      presets={[
        { label: "3d", value: ["2026-12-04", "2026-12-06"] },
        { label: "7d", value: ["2026-12-04", "2026-12-10"] },
      ]}
      onValueChange={(range) => console.log(range)}
    />
  );
}`,
  "tabs": `"use client";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/compose/tabs";

export function SettingsTabs() {
  return (
    <Tabs defaultValue="account">
      <TabsList>
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="tokens">Tokens</TabsTab>
      </TabsList>
      <TabsPanel value="account">Manage your handle.</TabsPanel>
      <TabsPanel value="tokens">Tune radii and contrast.</TabsPanel>
    </Tabs>
  );
}`,
  "label": `"use client";

import { Label } from "@/components/compose/label";

export function HandleField() {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="handle">Workspace handle</Label>
      <input id="handle" placeholder="compose-studio" />
    </div>
  );
}`,
  "separator": `"use client";

import { Separator } from "@/components/compose/separator";

export function LinkRow() {
  return (
    <div className="flex h-5 items-center gap-2.5 text-xs">
      <a href="/docs">Docs</a>
      <Separator orientation="vertical" />
      <a href="/api">API</a>
    </div>
  );
}`,
  "resizable": `"use client";

import { Resizable, ResizableHandle, ResizablePanel } from "@/components/compose/resizable";

export function SplitView() {
  return (
    <Resizable className="flex h-40 rounded-lg">
      <ResizablePanel defaultSize={40} minSize={20}>Files</ResizablePanel>
      <ResizableHandle aria-label="Resize panes" />
      <ResizablePanel defaultSize={60} minSize={30}>Editor</ResizablePanel>
    </Resizable>
  );
}`,
  "scroll-area": `"use client";

import { ScrollArea } from "@/components/compose/scroll-area";

const releases = Array.from({ length: 30 }, (_, i) => \`v1.0.\${30 - i}\`);

export function Releases() {
  return (
    <ScrollArea aria-label="Releases" className="h-40 w-56">
      <ul className="p-3">
        {releases.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </ScrollArea>
  );
}`,
  accordion: `"use client";

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/compose/accordion";

export function Faq() {
  return (
    <Accordion defaultValue={["install"]} className="w-72">
      <AccordionItem value="install">
        <AccordionTrigger>How do I install it?</AccordionTrigger>
        <AccordionPanel>Run the CLI with the component slug.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="style">
        <AccordionTrigger>Can I restyle it?</AccordionTrigger>
        <AccordionPanel>The source is yours, edit any class.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}`,
  collapsible: `"use client";

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/compose/collapsible";

export function Details() {
  return (
    <Collapsible className="w-64">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">3 files changed</span>
        <CollapsibleTrigger aria-label="Toggle files" />
      </div>
      <CollapsiblePanel>
        <ul className="pt-2 text-xs">
          <li>button.tsx</li>
          <li>card.tsx</li>
          <li>dialog.tsx</li>
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  );
}`,
  avatar: `"use client";

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/compose/avatar";

export function Team() {
  return (
    <AvatarGroup>
      <Avatar status="online">
        <AvatarImage src="/subham-avatar.png" alt="Subham" />
        <AvatarFallback>AN</AvatarFallback>
      </Avatar>
      <Avatar size="md" status="away">
        <AvatarFallback>JK</AvatarFallback>
      </Avatar>
    </AvatarGroup>
  );
}`,
  carousel: `"use client";

import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/compose/carousel";

const slides = ["Design", "Build", "Ship"];

export function Steps() {
  return (
    <Carousel className="w-64">
      <CarouselViewport>
        <CarouselContent>
          {slides.map((s) => (
            <CarouselItem key={s} className="grid place-items-center">{s}</CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <div className="mt-2 flex items-center justify-between">
        <CarouselPrevious />
        <CarouselIndicatorGroup>
          {slides.map((s, i) => (
            <CarouselIndicator key={s} page={i + 1} />
          ))}
        </CarouselIndicatorGroup>
        <CarouselNext />
      </div>
    </Carousel>
  );
}`,
  card: `import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/compose/card";

export function PlanCard() {
  return (
    <Card interactive className="w-64">
      <CardHeader>
        <CardTitle>Pro plan</CardTitle>
        <CardDescription>Everything in Free, plus blocks.</CardDescription>
      </CardHeader>
      <CardContent>$12 per month</CardContent>
      <CardFooter>Cancel anytime</CardFooter>
    </Card>
  );
}`,
  breadcrumb: `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/compose/breadcrumb";

export function Trail() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
  "aspect-ratio": `import { AspectRatio } from "@/components/compose/aspect-ratio";

export function Cover() {
  return (
    <AspectRatio ratio={16 / 9} className="w-72 overflow-hidden rounded-lg">
      <img src="/photos/sebastian-schuster-qT5bUfsDLlU.webp" alt="Project cover" />
    </AspectRatio>
  );
}`,
  direction: `import { Direction } from "@/components/compose/direction";

export function RtlRow() {
  return (
    <Direction dir="rtl" className="flex items-center gap-2 text-xs">
      <span>مرحبا</span>
      <span>ComposeUI</span>
    </Direction>
  );
}`,
  alert: `import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/compose/alert";

export function StatusNotice() {
  return (
    <Alert variant="success">
      <AlertIcon variant="success">✓</AlertIcon>
      <div>
        <AlertTitle>Styles published</AlertTitle>
        <AlertDescription>Updated tokens are live in app/globals.css.</AlertDescription>
      </div>
    </Alert>
  );
}`,
  skeleton: `import { Skeleton, SkeletonText } from "@/components/compose/skeleton";

export function CardSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
      <SkeletonText lines={2} className="flex-1" />
    </div>
  );
}`,
  spinner: `import { Spinner } from "@/components/compose/spinner";

export function LoadingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>
  );
}`,
  empty: `import { Empty, EmptyActions, EmptyDescription, EmptyIcon, EmptyTitle } from "@/components/compose/empty";

export function EmptyPacks() {
  return (
    <Empty>
      <EmptyIcon>+</EmptyIcon>
      <EmptyTitle>No token packs</EmptyTitle>
      <EmptyDescription>Create a pack to start tracking.</EmptyDescription>
      <EmptyActions>
        <button type="button" className="rounded-full px-3 py-1 text-xs font-medium">
          Create pack
        </button>
      </EmptyActions>
    </Empty>
  );
}`,
  item: `import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/compose/item";

export function PasskeyRow() {
  return (
    <Item interactive>
      <div className="flex min-w-0 items-center gap-2.5">
        <ItemMedia>✓</ItemMedia>
        <ItemContent>
          <ItemTitle>Security key synced</ItemTitle>
          <ItemDescription>Verified via hardware passkey</ItemDescription>
        </ItemContent>
      </div>
      <ItemActions>
        <button type="button" className="rounded-lg px-2.5 py-1 text-xs font-medium">
          Verify
        </button>
      </ItemActions>
    </Item>
  );
}`,
  kbd: `"use client";

import { Kbd, KbdGroup } from "@/components/compose/kbd";

export function ShortcutHint() {
  return (
    <KbdGroup matchKey="k">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  );
}`,
  typography: `import { Blockquote, H2, InlineCode, Lead, List, Muted, P } from "@/components/compose/typography";

export function EditorialSample() {
  return (
    <div className="space-y-2">
      <H2>Clear hierarchy</H2>
      <Lead>Readable type scales ready for light and dark surfaces.</Lead>
      <P>
        Pair body copy with <InlineCode>Geist Mono</InlineCode> for inline symbols.
      </P>
      <Blockquote>Good typography feels effortless.</Blockquote>
      <List>
        <li>Balanced tracking and line height</li>
        <li>Adaptive dark mode contrast</li>
      </List>
      <Muted>Updated December 2026</Muted>
    </div>
  );
}`,
  table: `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/compose/table";

export function ComponentsTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Component</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Size</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Button</TableCell>
          <TableCell>Stable</TableCell>
          <TableCell className="text-right font-mono">1.2 KB</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}`,
  "data-table": `"use client";

import { DataTable, type DataTableColumn } from "@/components/compose/data-table";

interface Row {
  id: string;
  status: string;
  amount: number;
}

const COLUMNS: DataTableColumn<Row>[] = [
  { key: "id", header: "Invoice", sortable: true },
  { key: "status", header: "Status", sortable: true },
  { key: "amount", header: "Amount", sortable: true, align: "right", render: (r) => \`$\${r.amount}\` },
];

export function InvoicesTable() {
  return (
    <DataTable
      data={[
        { id: "INV001", status: "Paid", amount: 250 },
        { id: "INV002", status: "Pending", amount: 150 },
      ]}
      columns={COLUMNS}
      selectable
      defaultSortKey="amount"
      filterPlaceholder="Filter invoices..."
    />
  );
}`,
  "code-block": `"use client";

import { CodeBlock } from "@/components/compose/code-block";

export function SnippetPreview() {
  return (
    <CodeBlock
      filename="route.ts"
      highlightLines={[2]}
      code={\`import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ ok: true });
}\`}
    />
  );
}`,
  message: `"use client";

import { Message, MessageActions, MessageAvatar, MessageContent } from "@/components/compose/message";

export function AssistantReply() {
  return (
    <Message from="assistant">
      <MessageActions>
        <div className="flex items-center gap-2">
          <MessageAvatar fallback="AI" />
          <span className="font-mono text-[10px] text-zinc-500">Assistant</span>
        </div>
      </MessageActions>
      <MessageContent>
        Generated flat chart surfaces with tabular metrics and zero overflow.
      </MessageContent>
    </Message>
  );
}`,
  bubble: `import { Bubble } from "@/components/compose/bubble";

export function ChatExchange() {
  return (
    <div className="space-y-2">
      <Bubble side="right">Ship the new surfaces to /components?</Bubble>
      <Bubble side="left">Already wired with live previews.</Bubble>
    </div>
  );
}`,
  "message-scroller": `"use client";

import { MessageScroller, MessageScrollerItem } from "@/components/compose/message-scroller";

export function LiveFeed({ items }: { items: string[] }) {
  return (
    <MessageScroller scrollKey={items.length}>
      {items.map((text, idx) => (
        <MessageScrollerItem key={idx}>{text}</MessageScrollerItem>
      ))}
    </MessageScroller>
  );
}`,
  attachment: `"use client";

import { Attachment, AttachmentList } from "@/components/compose/attachment";

export function FileAttachments() {
  return (
    <AttachmentList>
      <Attachment name="design-tokens.json" size="14 KB" dotClassName="bg-amber-500" onRemove={() => {}} />
      <Attachment name="hero-spec.png" size="240 KB" dotClassName="bg-sky-500" onRemove={() => {}} />
    </AttachmentList>
  );
}`,
  marker: `"use client";

import { Marker } from "@/components/compose/marker";

export function CitedCopy() {
  return (
    <p className="text-xs leading-relaxed">
      Nested corners align smoothly{" "}
      <Marker index={1} title="ComposeUI Tokens Guide" host="compose.subham12r.dev" /> without
      optical distortion.
    </p>
  );
}`,
  questionnaire: `"use client";

import { Questionnaire } from "@/components/compose/questionnaire";

export function FeedbackPrompt() {
  return (
    <Questionnaire
      steps={[
        {
          id: "aesthetic",
          prompt: "Preferred chart aesthetic?",
          options: ["Flat + subtle border", "Layered surface", "Minimal hairline"],
        },
      ]}
      onSubmit={(answers) => console.log(answers)}
    />
  );
}`,
  trace: `"use client";

import { Trace } from "@/components/compose/trace";

export function RunTimeline() {
  return (
    <Trace
      title="Execution Trace"
      totalDuration="61ms total"
      spans={[
        { name: "parse.ast", duration: "14ms", width: "36%", color: "var(--chart-2)" },
        { name: "resolve.tokens", duration: "28ms", width: "68%", color: "var(--chart-1)" },
        { name: "render.tree", duration: "19ms", width: "48%", color: "var(--chart-3)" },
      ]}
    />
  );
}`,
};
