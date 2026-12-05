# Flow diagrams

> **In short:** A ` ```reactflow ` block uses a small custom syntax to describe nodes, hops, and scenarios. The browser shows it as a static mermaid picture by default, and readers can switch to an interactive React Flow canvas with moving "packets" and step by step captions.

## Files involved

All paths are under `src/components/pages/articles/FlowDiagram/`.

| File                                                                             | What it does                                                            |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `index.tsx` + `hooks/useFlowDiagramIslands.ts`                                   | Finds `pre.reactflow` blocks, parses them, portals a diagram into each. |
| `parseFlowDiagram.ts`, `types.ts`                                                | The syntax parser and its types.                                        |
| `FlowDiagram.tsx`                                                                | Owns the state: view, scenario, selected node, playback.                |
| `FlowControls.tsx`                                                               | View switch, scenario switch, playback buttons.                         |
| `FlowStaticView.tsx`                                                             | Static view: renders mermaid (reuses the mermaid parts).                |
| `FlowInteractiveView.tsx`                                                        | Lazy loads `FlowCanvas` only when the reader switches.                  |
| `FlowCanvas.tsx`, `FlowNode.tsx`, `FlowPacketEdge.tsx`                           | The React Flow canvas, nodes, and animated edges.                       |
| `layout.ts`, `hooks/useFlowNodeLayout.ts`                                        | Auto layout with dagre, left to right or top to bottom.                 |
| `hooks/useFlowHighlight.ts`                                                      | Which nodes and edges are active or dimmed.                             |
| `hooks/useFlowPlayback.ts`, `hooks/useSmilPlayback.ts`, `hooks/useInViewport.ts` | Playback state and when the animation clock runs.                       |
| `toMermaid.ts`, `captions.ts`                                                    | Mermaid conversion and caption text.                                    |
| `returnArc.ts`                                                                   | The curved path for a hop that runs back, against the flow.             |

## The syntax

```text
title: How a phone reaches Pi-hole
packets: on
default: static
direction: LR

scenario "Router-wide"
> Shown as the caption for this scenario.

Router [hands out 192.168.0.20]
> Description shown when the node is clicked.

Ad blocked [nothing here] {blocked}

Phone --> Router
Router --> Pi-hole (all DNS)
Pi-hole --> Ad blocked (ad domain) {blocked}
> Caption shown for this hop when stepping.

mermaid:
    flowchart LR
        Phone --> Router
```

- `Name [detail] {tone}` declares a node. The id is the slugified name.
- `A --> B (label) {tone}` declares a hop. Nodes are created automatically.
- Tones: `neutral`, `secure`, `blocked`, `allowed`.
- `> text` adds prose to whatever is right above it.
- `mermaid:` (optional) gives a hand written mermaid picture for the static view.
- `direction:` (optional) is `LR` (left to right, the default) or `TB` (top to bottom, for a stack). Both views follow it.
- At least one `scenario` is needed. Real examples are in articles `02` and `03`.

## How it works

```mermaid
flowchart TD
    A["pre.reactflow"] --> B[parseFlowDiagram]
    B -- error --> X[console.error, keep the pre]
    B -- ok --> C[FlowDiagram]
    C --> D{view}
    D -- static --> E[FlowStaticView<br/>mermaid SVG]
    D -- interactive --> F[next/dynamic FlowCanvas<br/>React Flow + dagre]
    E --> G[source: scenario mermaid, or diagram mermaid, or toMermaid]
    F --> H[useFlowHighlight + packets]
```

1. The island hook parses each block. A block with a syntax error stays as plain text and logs to the console.
2. **Static view** (the default) shows mermaid. It uses the scenario's `mermaid:`, then the diagram's `mermaid:`, and otherwise `toMermaid()` builds one.
3. **Interactive view** loads React Flow and dagre on demand. dagre lays out all scenarios together, so nodes do not jump when you change scenario.
4. **Packets** are small dots that move along edges with SVG `<animateMotion>`. They loop, or play one hop at a time when stepping.
5. **Captions** show, by priority: the clicked node, then the current hop while stepping, then the scenario summary (`resolveCaption` in `captions.ts`).

## Good to know

- **The animation only runs when visible.** `useInViewport` and `useSmilPlayback` pause the SVG clock when the diagram is off screen or in the static view.
- **Reduced motion.** Playback switches to manual steps, the play button hides, and packets stay still.
- **Touch.** Inline canvases let a thumb scroll the page (`useBlockTouchPan`). The full view allows touch pan.
- **Hops that come back.** A hop that runs against the flow (like a webhook back to the app) is drawn as a curve under the boxes (or to their right, top to bottom) in the interactive view (`returnArc.ts`) and as a dashed arrow in the static view (`toMermaid.ts`). A hop that ends at a box means it arrived there, so show a failed delivery as a hop to its own `{blocked}` box, never as an arrow into the app.
- **The first scenario is the default** one readers see, and the one reading modes get a picture of.
- **Copy** always copies mermaid, not the `reactflow` text.
- **Reading modes get a picture** of the first scenario. `pnpm build` draws it. See [Reading mode](Reading-Mode.md).
- **Tone colours** in `diagramTones.ts` must be kept in step by hand with the `--tone-*` variables in `FlowDiagram.module.css`.
- **No build check.** Syntax errors are only visible in the browser console. Always look at the rendered page.

## Related pages

- [Mermaid diagrams](Mermaid-Diagrams.md)
- [Article markdown](Article-Markdown.md)
- [Reading mode](Reading-Mode.md)
