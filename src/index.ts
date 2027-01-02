// Public API — `my-you-eye`. The ONLY module a consuming app imports from.
//
// Organised by the showcase taxonomy (`ShowcaseGroup` in src/showcase/types.ts),
// alphabetical within each section. Every component contributes exactly two
// lines — its values (component + subcomponents + CVA variants object) and its
// types — so a reader can find any symbol by group, and `scripts/check-exports.mjs`
// can prove nothing a component folder calls public is missing here.
//
// Adding a component: add it to its group below, then run `npm run validate`.
// `check-exports.mjs` fails if a folder's index.ts exports anything this file
// does not re-export. Never use `export *` here — the explicit list IS the API.
//
// Sibling entry points, each with its own index: `my-you-eye/motion`,
// `/scenes`, `/present`, `/video`. Styles: `my-you-eye/styles.css` (Tailwind v4
// source) or `my-you-eye/styles.compiled.css` (pre-built), plus
// `my-you-eye/tokens.css` and `my-you-eye/themes/<name>.css`.

// ---------------------------------------------------------------------------
// Library helpers — framework-agnostic utilities, no component attached.
// ---------------------------------------------------------------------------
export { cn } from "./lib/cn";
export { clamp, clamp01 } from "./lib/math";
export { layered, grid, countCrossings } from "./lib/layout";
export type { LayoutNode, LayoutEdge, LayoutPosition, LayeredOptions, GridOptions } from "./lib/layout";

// ---------------------------------------------------------------------------
// Inputs — form controls and anything the user types into or picks from.
// ---------------------------------------------------------------------------
export { AutocompleteInput } from "./ui/autocomplete-input";
export type { AutocompleteInputProps } from "./ui/autocomplete-input";
export { Button, buttonVariants } from "./ui/button";
export type { ButtonProps } from "./ui/button";
export { ButtonGroup, buttonGroupVariants } from "./ui/button-group";
export type { ButtonGroupProps } from "./ui/button-group";
export { Checkbox, checkboxVariants } from "./ui/checkbox";
export type { CheckboxProps } from "./ui/checkbox";
export { CheckboxTree } from "./ui/checkbox-tree";
export type { CheckboxTreeProps, CheckboxTreeNode } from "./ui/checkbox-tree";
export { EditorTabBar } from "./ui/editor-tab-bar";
export type { EditorTabBarProps, EditorTab } from "./ui/editor-tab-bar";
export { ColorField } from "./ui/color-field";
export type { ColorFieldProps } from "./ui/color-field";
export { Combobox } from "./ui/combobox";
export type { ComboboxProps, ComboboxOption, ComboboxOptionAction, ComboboxGroup } from "./ui/combobox";
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from "./ui/context-menu";
export type { ContextMenuContentProps } from "./ui/context-menu";
export { FieldTrigger } from "./ui/field-trigger";
export type { FieldTriggerProps } from "./ui/field-trigger";
export { FileDrop, fileDropVariants } from "./ui/file-drop";
export { FindWidget } from "./ui/find-widget";
export type { FindWidgetProps, FindOptions, FindWidgetLabels } from "./ui/find-widget";
export type { FileDropProps, FileDropRejection, FileDropRejectReason, FileDropState } from "./ui/file-drop";
export { Input, inputVariants } from "./ui/input";
export type { InputProps } from "./ui/input";
export { InputGroup, inputGroupVariants } from "./ui/input-group";
export type { InputGroupProps } from "./ui/input-group";
export { Label, labelVariants } from "./ui/label";
export type { LabelProps } from "./ui/label";
export { MultiSelect } from "./ui/multi-select";
export type { MultiSelectProps, MultiSelectOption } from "./ui/multi-select";
export { NumberStepper, numberStepperVariants } from "./ui/number-stepper";
export type { NumberStepperProps } from "./ui/number-stepper";
export { RadioGroup, RadioGroupItem, radioGroupItemVariants } from "./ui/radio-group";
export type { RadioGroupProps, RadioGroupItemProps } from "./ui/radio-group";
export { Select, SelectTrigger, SelectContent, SelectItem, SelectValue, SelectGroup, SelectLabel, SelectSeparator } from "./ui/select";
export type { SelectProps, SelectTriggerProps, SelectContentProps, SelectItemProps } from "./ui/select";
export { RangeSlider, rangeSliderVariants } from "./ui/range-slider";
export type { RangeSliderProps, RangeSliderOverlay } from "./ui/range-slider";
export { SeekBar } from "./ui/seek-bar";
export type { SeekBarProps } from "./ui/seek-bar";
export { SegmentedControl, segmentedControlVariants } from "./ui/segmented-control";
export type { SegmentedControlProps, SegmentedOption } from "./ui/segmented-control";
export { SettingsRow, settingsRowVariants } from "./ui/settings-row";
export type { SettingsRowProps, SettingsControlWidth, SettingsControlSize, SettingsRowAlign } from "./ui/settings-row";
export { SettingsSection } from "./ui/settings-section";
export type { SettingsSectionProps } from "./ui/settings-section";
export { Slider, sliderTrackVariants } from "./ui/slider";
export type { SliderProps } from "./ui/slider";
export { Switch, switchVariants } from "./ui/switch";
export type { SwitchProps } from "./ui/switch";
export { TagInput } from "./ui/tag-input";
export type { TagInputProps, TagInputLabels } from "./ui/tag-input";
export { Textarea, textareaVariants } from "./ui/textarea";
export type { TextareaProps } from "./ui/textarea";

// ---------------------------------------------------------------------------
// Display — static presentation surfaces: content, code, media, chrome.
// ---------------------------------------------------------------------------
export { ActionBar, actionBarVariants } from "./ui/action-bar";
export type { ActionBarProps } from "./ui/action-bar";
export { Avatar, avatarVariants } from "./ui/avatar";
export type { AvatarProps } from "./ui/avatar";
export { Badge, badgeVariants } from "./ui/badge";
export type { BadgeProps } from "./ui/badge";
export {
  Card,
  cardVariants,
  CardHeader,
  cardHeaderVariants,
  CardTitle,
  CardContent,
  cardContentVariants,
  CardFooter,
  cardFooterVariants,
} from "./ui/card";
export type { CardProps, CardHeaderProps, CardContentProps, CardFooterProps } from "./ui/card";
export { CodeBlock, codeBlockVariants, CodeHeaderBar, LanguageBadge, tokenizeCode } from "./ui/code-block";
export type {
  CodeBlockProps,
  CodeBlockHighlightGroup, CodeBlockLabels,
  HighlightRangeDef,
  CodeHeaderBarProps,
  CodeToken,
  CodeTokenKind,
  HighlightedLine,
} from "./ui/code-block";
export { Collapsible, collapsibleRegionVariants } from "./ui/collapsible";
export type { CollapsibleProps } from "./ui/collapsible";
export { DeviceFrame, deviceFrameVariants } from "./ui/device-frame";
export type { DeviceFrameProps, DeviceFrameVariant } from "./ui/device-frame";
export {
  DiffBlock,
  diffBlockVariants,
  pairDiffLines,
  wordDiff,
  lcsDiffFlags,
} from "./ui/diff-block";
export type {
  DiffBlockProps,
  DiffLine,
  DiffLineType,
  DiffRow,
  WordDiffSegment,
  WordDiffResult,
  LcsDiffFlags,
} from "./ui/diff-block";
export { DiffStatChip, diffStatChipVariants } from "./ui/diff-stat-chip";
export type { DiffStatChipProps } from "./ui/diff-stat-chip";
export { EmptyState } from "./ui/empty-state";
export type { EmptyStateProps } from "./ui/empty-state";
export { FileIcon } from "./ui/file-icon";
export type { FileIconProps, FileIconResolver } from "./ui/file-icon";
export { Image, imageVariants } from "./ui/image";
export type { ImageProps } from "./ui/image";
export { Kbd } from "./ui/kbd";
export type { KbdProps } from "./ui/kbd";
export { Markdown, renderInline, markdownHeadings } from "./ui/markdown";
export type { MarkdownProps, MarkdownHeading } from "./ui/markdown";
export { Marquee } from "./ui/marquee";
export type { MarqueeProps } from "./ui/marquee";
export { MediaCard, mediaCardVariants } from "./ui/patterns/media-card";
export type { MediaCardProps } from "./ui/patterns/media-card";
export { MediaGrid, mediaGridVariants } from "./ui/patterns/media-grid";
export type { MediaGridProps } from "./ui/patterns/media-grid";
export { MediaRow, mediaRowVariants } from "./ui/patterns/media-row";
export type { MediaRowProps } from "./ui/patterns/media-row";
export { useRowSelection } from "./ui/patterns/media-row";
export type { RowSelection, RowSelectionRowProps, UseRowSelectionOptions } from "./ui/patterns/media-row";
export { ScrollArea, scrollAreaVariants } from "./ui/scroll-area";
export type { ScrollAreaProps } from "./ui/scroll-area";
export { Separator, separatorVariants } from "./ui/separator";
export type { SeparatorProps } from "./ui/separator";
export { StatusButton } from "./ui/status-button";
export type { StatusButtonProps } from "./ui/status-button";
export { StatusDot, statusDotVariants } from "./ui/status-dot";
export type { StatusDotProps } from "./ui/status-dot";
export { Terminal, terminalVariants } from "./ui/terminal";
export type { TerminalProps, TerminalEntry, TerminalPromptGlyph } from "./ui/terminal";
export { Thread, ThreadStop, threadVariants } from "./ui/thread";
export type { ThreadProps, ThreadStopProps } from "./ui/thread";

// ---------------------------------------------------------------------------
// Feedback — transient status: loading, progress, alerts, toasts.
// ---------------------------------------------------------------------------
export { Alert, alertVariants } from "./ui/alert";
export type { AlertProps, AlertAccent } from "./ui/alert";
export { LevelMeter, levelMeterVariants } from "./ui/level-meter";
export type { LevelMeterBarRadius, LevelMeterProps, LevelMeterSource } from "./ui/level-meter";
export { Meter, meterVariants } from "./ui/meter";
export type { MeterProps, MeterItem } from "./ui/meter";
export { Progress } from "./ui/progress";
export type { ProgressProps, ProgressSegment } from "./ui/progress";
export { ProgressRing, progressRingVariants } from "./ui/progress-ring";
export type { ProgressRingProps } from "./ui/progress-ring";
export { Skeleton, skeletonVariants } from "./ui/skeleton";
export type { SkeletonProps } from "./ui/skeleton";
export { Spinner, spinnerVariants } from "./ui/spinner";
export type { SpinnerProps } from "./ui/spinner";
export { Toaster, useToast, toastVariants } from "./ui/toast";
export type { ToastData, ToastClassNames, ToasterProps, ToasterPlacement } from "./ui/toast";

// ---------------------------------------------------------------------------
// Overlay — anything that renders in a portal above the page.
// ---------------------------------------------------------------------------
export { CommandPalette } from "./ui/command-palette";
export type { CommandPaletteProps, CommandAction } from "./ui/command-palette";
export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
export type { DialogBodyProps, DialogContentProps } from "./ui/dialog";
export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
} from "./ui/drawer";
export type { DrawerContentProps, DrawerFooterProps, DrawerHeaderProps } from "./ui/drawer";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownSubmenu,
  DropdownSubmenuTrigger,
  DropdownSubmenuContent,
} from "./ui/dropdown-menu";
export type { DropdownMenuContentProps, DropdownMenuItemProps, DropdownMenuCheckboxItemProps, DropdownMenuRadioItemProps } from "./ui/dropdown-menu";
export { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverClose } from "./ui/popover";
export type { PopoverContentProps } from "./ui/popover";
export { TooltipProvider, Tooltip, TooltipContent } from "./ui/tooltip";

// ---------------------------------------------------------------------------
// Navigation — moving between places.
// ---------------------------------------------------------------------------
export { ActivityBar } from "./ui/activity-bar";
export type { ActivityBarProps, ActivityBarItem } from "./ui/activity-bar";
export { Breadcrumbs } from "./ui/breadcrumbs";
export type { BreadcrumbsProps, BreadcrumbItem } from "./ui/breadcrumbs";
export { Link, linkVariants } from "./ui/link";
export type { LinkProps } from "./ui/link";
export { NavList, NavListItem, NavListGroup, navListItemVariants } from "./ui/nav-list";
export type { NavListProps, NavListOrientation, NavListIndicator, NavListItemProps, NavListGroupProps } from "./ui/nav-list";
export { PageHeader, pageHeaderVariants } from "./ui/page-header";
export type { PageHeaderProps } from "./ui/page-header";
export { Pagination } from "./ui/pagination";
export type { PaginationProps } from "./ui/pagination";
export { StatusBar, StatusBarItem } from "./ui/status-bar";
export type { StatusBarProps, StatusBarItemProps } from "./ui/status-bar";
export {
  Stepper,
  StepperList,
  StepperPanel,
  StepperPanelTitle,
  StepperActions,
  stepperMarkerVariants,
} from "./ui/stepper";
export type {
  StepperProps,
  StepperStep,
  StepperListProps,
  StepperListLabels,
  StepperPanelProps,
  StepperPanelTitleProps,
  StepperActionsProps,
} from "./ui/stepper";
export { Step, Steps } from "./ui/steps";
export type { StepProps, StepsProps } from "./ui/steps";
export { TableOfContents, useScrollSpy } from "./ui/table-of-contents";
export type { TableOfContentsProps, ScrollSpyOptions } from "./ui/table-of-contents";
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps } from "./ui/tabs";

// ---------------------------------------------------------------------------
// Canvas — the node-graph editor tier: pannable surface, nodes, ports, edges.
// ---------------------------------------------------------------------------
export { Annotation } from "./ui/annotation";
export type { AnnotationProps } from "./ui/annotation";
export { Canvas, Edge, edgeVariants } from "./ui/canvas";
export type { CanvasProps, EdgeProps } from "./ui/canvas";
export { ConnectionLayer } from "./ui/connection-layer";
export type { ConnectionLayerProps, ConnectionLayerEdge } from "./ui/connection-layer";
export {
  ConnectionLine,
  ConnectionPath,
  connectionLineVariants,
  ConnectionLabelPortalContext,
  generatePath,
  getArrowAngle,
  getPointAtT,
  getRoutePoints,
  generateGappedPath,
  getRouteLength,
  computeBundleOffsets,
  findClearLabelT,
  ALL_ANCHORS,
  CORNER_ANCHORS,
  SIDE_ANCHORS,
  anchorNormal,
  anchorPoint,
  isAnchoredEnd,
  radialBorderPoint,
  rectCenter,
  resolveEnds,
  ARROWHEADS,
  ARROWHEAD_SHAPES,
  resolveArrowhead,
} from "./ui/connection-line";
export type {
  ConnectionLineProps,
  Point,
  ObstacleRect,
  ConnectionKind,
  ConnectionVariant,
  AnchorName,
  AnchorRect,
  AnchoredEnd,
  EdgeEnd,
  ResolvedEnds,
  ArrowheadShape,
  ArrowheadProp,
  ArrowheadDef,
} from "./ui/connection-line";
export { Graph } from "./ui/patterns/graph";
export type { GraphProps, EditorNode, EditorEdge, PortRef } from "./ui/patterns/graph";
export { GraphGroup, graphGroupVariants } from "./ui/graph-group";
export type { GraphGroupProps } from "./ui/graph-group";
export { GraphNode, graphNodeVariants } from "./ui/graph-node";
export type { GraphNodeProps, PortDef, GraphNodeRow } from "./ui/graph-node";
export { Port, portVariants } from "./ui/port";
export type { PortProps } from "./ui/port";

// ---------------------------------------------------------------------------
// Charts — the data-visualisation family plus its shared frame and scales.
// These take a domain-props API and own their subtree (AGENTS.md §2.3).
// ---------------------------------------------------------------------------
export { BarChart } from "./ui/bar-chart";
export type { BarChartProps, BarChartSeries } from "./ui/bar-chart";
export { CalendarHeatmap } from "./ui/calendar-heatmap";
export type { CalendarHeatmapProps, CalendarHeatmapEntries, CalendarHeatmapCellRadius, CalendarHeatmapLabelSize } from "./ui/calendar-heatmap";
export {
  ChartFrame,
  ChartGhost,
  useReadableForeground,
  measureTextWidth,
  truncateToWidth,
  CHART_COLOR_TOKENS,
  CHART_SEQUENTIAL_TOKENS,
  chartColorToken,
  chartFill,
  chartStroke,
  chartBg,
  chartToneBg,
  chartToneFill,
  formatCompactNumber,
  formatTickNumber,
  formatTickPercentage,
  formatTickBytes,
  formatTickCurrency,
  niceTicks,
} from "./ui/patterns/chart-frame";
export type {
  ChartFrameProps,
  ChartFrameLegendItem,
  ChartFrameRenderCtx,
  ChartGhostProps,
  ChartColorToken,
  ChartSequentialToken,
  ChartToneToken,
} from "./ui/patterns/chart-frame";
export { Funnel } from "./ui/funnel";
export type { FunnelProps, FunnelStage } from "./ui/funnel";
export { Gauge } from "./ui/gauge";
export type { GaugeProps, GaugeThresholdBand } from "./ui/gauge";
export { Heatmap } from "./ui/heatmap";
export type { HeatmapProps } from "./ui/heatmap";
export { Legend } from "./ui/legend";
export type { LegendProps, LegendItem } from "./ui/legend";
export { LineChart } from "./ui/line-chart";
export type { LineChartProps, LineChartSeries } from "./ui/line-chart";
export { PieChart } from "./ui/pie-chart";
export type { PieChartProps, PieChartSlice } from "./ui/pie-chart";
export { RangePlot } from "./ui/range-plot";
export type { RangePlotProps, RangePlotRow } from "./ui/range-plot";
export { ScatterPlot } from "./ui/scatter-plot";
export type { ScatterPlotProps, ScatterSeries, ScatterPoint } from "./ui/scatter-plot";
export { Sparkline } from "./ui/sparkline";
export type { SparklineProps } from "./ui/sparkline";

// ---------------------------------------------------------------------------
// Data — tabular and hierarchical data presentation.
// ---------------------------------------------------------------------------
export { CellType } from "./ui/cell-type";
export type { CellTypeProps, CellTypeLabels, CellValueType, UrlReplacement } from "./ui/cell-type";
export { DataList } from "./ui/data-list";
export type { DataListProps, DataListItem } from "./ui/data-list";
export { DataTable, dataTableVariants } from "./ui/patterns/data-table";
export type { DataTableProps, DataTableColumn, DataTableSort } from "./ui/patterns/data-table";
export { SortableList, SortableHandle } from "./ui/sortable-list";
export type { SortableListProps, SortableItemState, SortableHandleProps, SortableHandleElementProps } from "./ui/sortable-list";
export {
  Table,
  tableVariants,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "./ui/table";
export type {
  TableProps,
  TableHeaderProps,
  TableRowProps,
  TableHeadProps,
  TableCellProps,
} from "./ui/table";
export { TreeList, treeListVariants } from "./ui/tree-list";
export type { TreeListProps, TreeListColumn, TreeListNode } from "./ui/tree-list";
export { Timeline } from "./ui/timeline";
export type {
  TimelineProps,
  TimelineEvent,
  TimelineEventState,
  TimelineDensity,
  TimelineLabelPlacement,
} from "./ui/timeline";
export { TreeView } from "./ui/tree-view";
export type { TreeViewProps, TreeNode, TreeNodeValue } from "./ui/tree-view";

// ---------------------------------------------------------------------------
// Patterns — compositions built FROM the primitives above (src/ui/patterns/).
// ---------------------------------------------------------------------------
export { ChoiceCard, ChoiceCardGroup, choiceCardVariants } from "./ui/patterns/choice-card";
export type { ChoiceCardProps, ChoiceCardGroupProps } from "./ui/patterns/choice-card";
export { Comparison } from "./ui/patterns/comparison";
export type { ComparisonProps } from "./ui/patterns/comparison";
export { ConfirmDialog } from "./ui/patterns/confirm-dialog";
export type { ConfirmDialogProps } from "./ui/patterns/confirm-dialog";
export { FileTree } from "./ui/patterns/file-tree";
export type { FileTreeProps, FileTreeNode, FileGitStatus } from "./ui/patterns/file-tree";
export { FormField } from "./ui/patterns/form-field";
export type { FormFieldProps } from "./ui/patterns/form-field";
export { FormGrid } from "./ui/patterns/form-grid";
export type { FormGridProps } from "./ui/patterns/form-grid";
export { KeyValueEditor } from "./ui/patterns/key-value-editor";
export type { KeyValueEditorProps, KeyValueRow, KeyValuePreset } from "./ui/patterns/key-value-editor";
export { PageShell } from "./ui/patterns/page-shell";
export type { PageShellProps } from "./ui/patterns/page-shell";
export { SelectionBar, selectionBarVariants } from "./ui/patterns/selection-bar";
export type { SelectionBarProps, SelectionBarAction } from "./ui/patterns/selection-bar";
export { SequenceDiagram } from "./ui/patterns/sequence-diagram";
export type {
  SequenceDiagramProps,
  SequenceParticipant,
  SequenceMessage,
  SequenceNote,
  SequenceItem,
  SequenceActivation,
} from "./ui/patterns/sequence-diagram";
export { StatCard } from "./ui/patterns/stat-card";
export type { StatCardProps, StatCardDelta, StatCardSparklineProps } from "./ui/patterns/stat-card";
export { SidebarContainer } from "./ui/sidebar-container";
export type { SidebarContainerProps } from "./ui/sidebar-container";
export { StatGrid, STAT_GRID_COLUMNS_CLASS } from "./ui/patterns/stat-grid";
export type { StatGridProps, StatGridItem, StatGridColumnMap, StatGridGap } from "./ui/patterns/stat-grid";
export { SplitPane, ResizeHandle, DockOverlay, resizePair, MIN_FRACTION } from "./ui/split-pane";
export type {
  SplitPaneProps,
  SplitNode,
  SplitLeaf,
  SplitBranch,
  ResizeHandleProps,
  DockOverlayProps,
  DockEdge,
} from "./ui/split-pane";
export { AmbientBackdrop } from "./ui/decorators/ambient-backdrop";
export type { AmbientBackdropProps } from "./ui/decorators/ambient-backdrop";
export { TexturedSurface, texturedSurfaceVariants } from "./ui/decorators/textured-surface";
export type { TexturedSurfaceProps, TextureName } from "./ui/decorators/textured-surface";
export { Toolbar } from "./ui/patterns/toolbar";
export type { ToolbarProps, ToolbarFilterChip } from "./ui/patterns/toolbar";

// ---------------------------------------------------------------------------
// Typography.
// ---------------------------------------------------------------------------
export { TitleBar } from "./ui/title-bar";
export type { TitleBarProps } from "./ui/title-bar";
export { Typography } from "./ui/typography";
export type { TypographyProps } from "./ui/typography";
export { VirtualList, computeVirtualWindow, DEFAULT_OVERSCAN } from "./ui/virtual-list";
export type { VirtualListProps, VirtualWindow } from "./ui/virtual-list";
