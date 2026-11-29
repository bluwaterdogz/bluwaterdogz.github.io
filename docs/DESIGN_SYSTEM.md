# Design system

The public component entry is [src/components/common/index.ts](../src/components/common/index.ts). Shared UI uses React, native HTML behavior, and SCSS Modules. Portfolio data, localization keys, routes, and random artwork choices belong to adapters outside the public UI entry.

## Getting started

Import the styles once in the host application:

    import "./styles/theme.scss";
    import "./styles/styles.scss";
    import "font-awesome/css/font-awesome.min.css";

The existing select chevron and caller-supplied portfolio icons use the installed Font Awesome stylesheet. No new icon dependency is required.

Set theme-light or theme-dark on the document element. The portfolio's ThemeStore already does this. Another application can own its own theme state.

Import components through the public entry:

    import { Button, Card, Pill, TextInput, Timeline } from "@common";

Public primitives accept className. Native-element components forward native attributes. The caller supplies visible copy and accessible labels.

## Import aliases

TypeScript paths in tsconfig.json are the source of truth; Vite derives its aliases from them, and Storybook uses the same Vite configuration. Use @common for the shared component entry. Main directories have @assets, @components, @hooks, @layouts, @pages, @routes, @service, @stores, and @styles aliases. @/ also resolves from src. Keep colocated imports relative.

## Colors and themes

There are two independent color sources:

- [SCSS palette](../src/styles/_palette.scss) owns raw SCSS palette values.
- [Canvas palette](../src/styles/canvas-colors.ts) owns typed canvas palette values and formatting.

The light-colors and dark-colors files map palette values to semantic roles. The theme stylesheet emits those mappings as CSS custom properties.

UI roles include --text, --subtext, --background, --highlight, --on-highlight, --border, --interactive-surface, --body-text, --display-text, --control-text, --button-text, --pill-active-text, and --gradient-pill-text. Gradient roles include --gradient-primary, --accent, and --accent-mid.

Choose semantic roles for UI styling. Raw palette values are appropriate for intentional decorative palettes. A custom pill color can use a semantic token or a timeline's inherited row color.

The colors stylesheet exposes semantic Sass aliases and shared gradients. The shared $subtle-gradient is the 150-degree translucent card wash. Refine it in one place.

## Styles and mixins

Use one public mixin import:

    @use "../../../styles/mixins" as *;

Implementation files live under src/styles/mixins:

| Module | Responsibility |
| --- | --- |
| tokens | Typography and timeline measurements |
| typography | Text categories and heading treatments |
| layout | Columns and collections |
| timeline | Rails, dots, and color progression |
| surfaces | Frosted surfaces and pill treatments |
| controls | Button and input interaction treatments |
| borders | Gradient fills and masked outlines |

The public _mixins.scss forwards these modules. The _gradients.scss file owns the gradient value function, and _typography.scss contains global element defaults. Hero-specific responsive layouts live beside the hero.

Shared components own their appearance. Page modules supply layout, placement, and intentional composition overrides. Avoid copying backgrounds, hover states, sizing, or focus rules into callers. Primitive styles use low-specificity selectors so layout classes can refine placement.

## Components and variants

| Component | API and purpose |
| --- | --- |
| Button | Gradient, transparent, or directional variant. Default, compact, or icon size. Native button attributes, loading, and disabled states. |
| Pill | Default or rainbow variant, selected state, and optional color. Static span by default. |
| PillList | Wrapping list layout with caller-owned list items. |
| TextInput | Native input props, optional leading content, and wrapperClassName. |
| Select | Single value/onValueChange or multiple values/onValuesChange. List or pill options, custom option content, disabled options, clear-selection badge. |
| Dropdown | Open/defaultOpen/onOpenChange, trigger render function, and panel content. Owns dismissal and focus. |
| Card | Project, feature, or colored variant; colored cards accept teal/blue/purple tone. Artwork and children. Copy, tags, and navigation are caller-owned. |
| CardList | Items, getKey, renderItem, and default or compact spacing. |
| Container | Wide, standard, or prose width. |
| PageShell | Background, header, and ending slots, with contentWidth. |
| PageHeading | Page eyebrow, title, description, and children. |
| PageEyebrow | Main-page eyebrow treatment. |
| Text | Typography variant independent of semantic HTML element. |
| Statement | Content or section variant, rendered as p or blockquote. |
| InputGroup | Visible label and content grouping; htmlFor associates a native input. |
| Badge | Supplementary count/status content. |
| Timeline | Stable-ID selection with child panels or a render function. |

### Buttons and pills

The as prop keeps the rendered element and its attributes typed:

    <Button type="submit" variant="gradient">Save</Button>
    <Button as="a" href="/download" size="compact">Download</Button>
    <Button as={Link} to="/projects">Projects</Button>

    <Pill>Static technology</Pill>
    <Pill as="button" selected={selected} onClick={toggle}>Filter</Pill>
    <Pill as={Link} to="/projects?skill=3" color="var(--timeline-color)">
      TypeScript
    </Pill>

Core primitives do not import the portfolio router or translation resources. Callers supply router components through as. Disabled link-style buttons prevent navigation. Loading buttons expose aria-busy.

Static pills have no hover interaction. Interactive pills use buttons or links. Selected technology options expose aria-selected in a listbox. Toggle pills use aria-pressed.

Directional carets are reserved for the Skills previous/next view controls. System diagrams use SVG arrowheads only to express connection direction.

### Select state

Single selection:

    <Select label="Company" placeholder="Choose a company"
      options={options} value={company} onValueChange={setCompany} />

Multiple selection:

    <Select multiple appearance="pills" label="Technology"
      placeholder="All technologies" options={options}
      values={technologies} onValuesChange={setTechnologies}
      clearLabel="Clear technologies" />

Arrow keys, Home, and End move between enabled options. Escape closes the panel and returns focus to its trigger. Outside interaction and focus leaving the dropdown close it. Single selection returns focus to the trigger. Multiple selection stays open.

CustomSelect remains a compatibility adapter for existing value/onChange callers. New callers use Select.

### Timeline composition

    <Timeline items={steps} selectedId={stepId} onSelectedIdChange={setStepId}>
      {(index, item) => (
        <>
          <Text as="h3" variant="lead">{content[item.id].title}</Text>
          <Text>{content[item.id].body}</Text>
        </>
      )}
    </Timeline>

Omit selectedId for uncontrolled selection and optionally supply defaultSelectedId. Selection follows stable IDs across reordering. If the selected item disappears, the first available item is displayed. Empty lists render nothing.

Pass one child panel per item as an alternative to a render function. Arrow keys, Home, and End select and focus a pill. Its aria-controls attribute connects to the live detail panel.

### Layout slots

    <PageShell contentWidth="standard"
      background={<PageBackground />}
      header={<PageHeading eyebrow={eyebrow} title={title} />}
      ending={<PageEnder />}>
      {sections}
    </PageShell>

PageShell owns page geometry and container sizing. The caller chooses decorations. PageBackground uses the muted-background preset; PageEnder uses the closing mesh preset. Backgrounds clip their own canvases so dropdowns can extend beyond page content.

### Cards and portfolio adapters

Card owns appearance and artwork/content regions. CardList owns spacing. Neither knows project records, translations, or icon libraries.

ProjectItem translates a project and composes a project card. PolyhedronCardList accepts localized titles/descriptions and supplies random artwork to feature cards. SkillPills converts skill records and portfolio links into generic pills.

Keep new domain adapters alongside their domain. Add a primitive variant when there is an intentional visual difference shared by callers.

## Typography

Use the shared mixins or Text. Heading level and visual category are independent.

Categories are display, title, heading, smaller section heading, subheading, lead, body, small, label, button, link, and pill. Quotes reuse the display font with content/section variants.

Choose an existing category before adding a new font scale. Component modules may refine spacing around text. Copy belongs in the caller's localization resources.

## Polyhedron system

Reusable renderers live under src/components/common/polyhedron:

- geometry.ts owns vertices, edges, convex hulls, interpolation, rotation, and projection.
- rendering.ts owns depth-faded edges, vertex glow, and structural drawing.
- interactive-polyhedron.tsx owns the individual canvas and drag/keyboard interaction.
- scene-background.tsx owns the multi-object animated scene.
- mesh-background.tsx owns the connected mesh scene.
- positioned-polyhedron.tsx anchors a decorative shape in a positioned container.
- presets.ts owns the muted-page and closing-mesh configurations.

Reuse a preset to reproduce an existing treatment. Supply explicit props for a new treatment. The decorative option removes the individual renderer's keyboard stop; positioned shapes use it automatically.

Geometry/rendering are shared. Each scene retains lifecycle handling suited to its interaction. Preserve visibility handling, reduced motion, DPR limits, and cleanup when refining renderers. Legacy homepage import paths re-export the shared implementations.

## Refinement and reuse

1. Start with semantic color, control, and surface tokens.
2. Refine the primitive in the local catalogue, checking both themes and focus/selection states.
3. Check composed layouts at phone and desktop widths.
4. Update domain adapters rather than duplicating primitive styling.
5. Run TypeScript, relevant lint, and a temporary production build.

For another project, start with src/styles, the needed public primitives, and src/components/common/index.ts. Portfolio adapters, stores, service data, translations, and hero layouts remain outside the core.

Canvas and SCSS palettes intentionally have separate sources. Keep each authoritative for its renderer.

## Local visual catalogue

This workspace's catalogue is in docs/catalogue.local with configuration in docs/storybook-config. The catalogue is ignored by Git; the configuration is shared. The catalogue has no application route or production entry.

Run:

    npm run storybook -- --host 127.0.0.1 --ci --no-open --disable-telemetry

Open http://127.0.0.1:6006. The toolbar switches light/dark. Stories cover typography, control states, composed cards/timelines/pages, and geometry presets. Exercise hover/focus and narrow the viewport while refining.

Catalogue source files are intentionally absent from commits. A fresh checkout will not contain this private catalogue. The shared configuration, components, and this document remain ordinary repository files. Run npm run build-storybook to generate docs/storybook; generated output stays ignored and is not part of the portfolio deployment.

## Validation

- npx tsc -b
- Targeted ESLint on changed components
- npx vite build --outDir /tmp/portfolio-design-system-check
- Control checks for native button behavior, selection, clearing, keyboard focus, and timeline navigation
- Desktop/mobile composition checks in both themes

The refactor baseline covers heading/control geometry on Home, Projects, Skills, About, and one project detail in both themes at 390px and 1440px. Animated canvases are checked separately from static layout measurements.


## Project story diagrams and decisions

ProjectStorySection in src/service/project/types.ts includes DiagramSection and DecisionsSection. Add structural records only to src/service/project/stories.ts; all project copy belongs in locale resources. Project records compose these types alongside text, architecture, timeline, and outcome sections.

SystemDiagram is exported from @common. It accepts caller-localized nodes, edges, groups, direction, and showLegend. It uses HTML colored cards and measured SVG connections. Forward edges determine automatic ranks when positions are omitted; explicit positions take priority. Connections route around measured obstacles in either flow direction. Resizing and text reflow trigger ResizeObserver measurements. Flow is vertical by default. Pass direction="horizontal" to transpose levels and columns on desktop; mobile remains vertical. Optional zero-based level and column properties pin nodes to grid slots, including empty positions. Unspecified positions keep the automatic graph layout. Narrow screens can scroll the diagram region horizontally when preserving explicit columns requires more room. Nodes are content-sized, with centered small typography and wrapping equal-width static pills. Bidirectional connections use two parallel paths with opposing arrowheads. Unknown edge endpoints and empty groups are omitted. Node IDs must be unique. Optional edge IDs are required only when translating a connection label.

Card's colored variant has tone="teal" | "blue" | "purple". It uses the existing accent, accent-mid, and highlight theme roles. It has no new raw colors or dependencies.

DecisionsSection renders a heading per decision followed by three or four equal-width project cards. Cards wrap on tablet and stack on phones. All fields share the same treatment, including outcome. Optional translations are checked before rendering.

For section ID SECTION in project PROJECT, the translation prefix is:

    data.projects.stories.PROJECT.sections.SECTION

Diagram keys beneath that prefix:

- title
- description (optional)
- nodes.NODE.label
- nodes.NODE.detail (optional)
- nodes.NODE.items.ITEM (optional; ITEM is a string in the node's items array)
- nodes.NODE.legend (optional; used when showLegend is true)
- edges.EDGE.label (optional; requires an explicit edge ID)
- groups.GROUP.label (optional)
- groups.GROUP.items.ITEM (optional; ITEM is a string in the group items array)

Decision keys beneath the same prefix:

- title
- description (optional)
- items.DECISION.title
- items.DECISION.description (optional)
- items.DECISION.constraint
- items.DECISION.approach
- items.DECISION.tradeoffs
- items.DECISION.outcome

Shared headings are projects.detail.decisionFields.constraint, .approach, .tradeoffs, and .outcome. These exist in all supported locales. Do not add missing optional project keys just to satisfy a template; absent keys render no content.

The local catalogue's Local Project Sections stories exercise branching/converging paths, feedback edges, groups, legends, long copy, vertical layout, and both three- and four-field decision groups. They remain local-only.


### Text section composition

A text story section may specify subsections: string[]. Its own title/content form the main heading and introduction; each referenced section's original title/content is rendered under an H3. Translation paths remain unchanged. Structural references live in stories.ts.

ProjectStory renders text blocks at full content width, including short consecutive runs. Runs longer than two are automatically grouped under the first section, preserving all remaining headings and copy. Explicitly grouped sections remain single sections. Story spacing and paragraph widths use shared spacing and prose tokens.


Domain boundaries use DiagramDomain with a dashed theme border, heading, and shared technology pills. Group headers reserve grid space and are included in routing obstacles. DiagramNodeCard renders compact title/detail/pills without icons. DiagramPills is shared by nodes and headers. Existing icon fields remain accepted for compatibility but are not rendered.

Connections use a small orthogonal visibility grid around measured node and header rectangles, including same-level and upward connections across domains. Bends use quadratic curves capped by the routing clearance and adjacent segment lengths. If a preferred connection port is obstructed, another card side is used. Bidirectional flow retains two parallel, opposing arrow paths. Label placement falls back below the canvas when there is insufficient room near a connection. No diagram engine dependency is required.
