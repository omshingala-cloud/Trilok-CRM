# FreeCAD MCP Skill

Use this skill when the user wants to control FreeCAD via Claude, create 3D models/parts/assemblies, run FEM analysis, execute Python code in FreeCAD, or work with the FreeCAD parts library — all via the Model Context Protocol (MCP).

---

## Overview

**freecad-mcp** connects Claude to a running FreeCAD instance via XML-RPC. Claude sends commands; FreeCAD executes them and returns results + screenshots.

**Architecture:**
```
Claude ←→ MCP Server (freecad-mcp) ←→ XML-RPC ←→ FreeCAD Addon (RPC Server on port 9875)
```

---

## Setup

### 1. Install FreeCAD Addon

Copy `addon/FreeCADMCP` to FreeCAD's Mod directory:

| OS | Path |
|----|------|
| Windows | `%APPDATA%\FreeCAD\Mod\` |
| Mac | `~/Library/Application Support/FreeCAD/Mod/` |
| Linux (apt) | `~/.local/share/FreeCAD/Mod/` |
| Linux (snap) | `~/snap/freecad/common/Mod/` |

```bash
cp -r addon/FreeCADMCP ~/.FreeCAD/Mod/
```

Restart FreeCAD → select **"MCP Addon"** from Workbench list → click **"Start RPC Server"**.

### 2. Configure Claude Desktop (`claude_desktop_config.json`)

**Standard (with screenshots):**
```json
{
  "mcpServers": {
    "freecad": {
      "command": "uvx",
      "args": ["freecad-mcp"]
    }
  }
}
```

**Text-only (saves tokens):**
```json
{
  "mcpServers": {
    "freecad": {
      "command": "uvx",
      "args": ["freecad-mcp", "--only-text-feedback"]
    }
  }
}
```

**Developer mode (local clone):**
```json
{
  "mcpServers": {
    "freecad": {
      "command": "uv",
      "args": ["--directory", "/path/to/freecad-mcp/", "run", "freecad-mcp"]
    }
  }
}
```

**Remote FreeCAD instance:**
```json
{
  "mcpServers": {
    "freecad": {
      "command": "uvx",
      "args": ["freecad-mcp", "--host", "192.168.1.100"]
    }
  }
}
```

> For remote: enable **Remote Connections** in FreeCAD MCP toolbar, set **Allowed IPs**, restart RPC server.

---

## Available MCP Tools

| Tool | Description |
|------|-------------|
| `create_document(name)` | Create a new FreeCAD document |
| `create_object(doc_name, obj_type, obj_name, obj_properties)` | Create Part/Draft/PartDesign/FEM object |
| `edit_object(doc_name, obj_name, obj_properties)` | Modify object properties |
| `delete_object(doc_name, obj_name)` | Remove an object |
| `execute_code(code)` | Run arbitrary Python in FreeCAD |
| `get_view(view_name, width, height, focus_object)` | Screenshot of active view |
| `get_objects(doc_name)` | List all objects in document |
| `get_object(doc_name, obj_name)` | Get a single object's properties |
| `get_parts_list()` | List parts library contents |
| `insert_part_from_library(relative_path)` | Insert a library part |
| `list_documents()` | List all open documents |

### View names for `get_view`:
`Isometric`, `Front`, `Top`, `Right`, `Back`, `Left`, `Bottom`, `Dimetric`, `Trimetric`

---

## Object Types

```
Part::Box          Part::Cylinder     Part::Sphere       Part::Cone
Part::Torus        Part::Fuse         Part::Cut          Part::Common
Draft::Circle      Draft::Wire        Draft::Rectangle
PartDesign::Body   PartDesign::Pad    PartDesign::Pocket
Fem::AnalysisPython  Fem::ConstraintFixed  Fem::MaterialCommon  Fem::FemMeshGmsh
```

---

## Asset Creation Strategy (Always Follow)

1. **Before starting**: call `get_objects()` to confirm current document state
2. **Check parts library first**: `get_parts_list()` → `insert_part_from_library()` if available
3. **Otherwise**: `create_object()` → `edit_object()` to refine properties
4. **Name objects clearly** and descriptively
5. **Set position/scale/rotation** explicitly via `edit_object()`
6. **Verify after editing**: call `get_object()` to confirm properties applied
7. **Complex ops**: use `execute_code()` with custom Python

---

## Usage Examples

### Create a cylinder
```json
{
  "doc_name": "MyDoc",
  "obj_name": "Cylinder",
  "obj_type": "Part::Cylinder",
  "obj_properties": {
    "Height": 30,
    "Radius": 10,
    "Placement": {
      "Base": {"x": 0, "y": 0, "z": 0},
      "Rotation": {"Axis": {"x": 0, "y": 0, "z": 1}, "Angle": 0}
    },
    "ViewObject": {"ShapeColor": [0.5, 0.5, 0.5, 1.0]}
  }
}
```

### FEM Analysis setup
```json
// 1. Create analysis container
{"obj_type": "Fem::AnalysisPython", "obj_name": "FemAnalysis"}

// 2. Add material
{"obj_type": "Fem::MaterialCommon", "analysis_name": "FemAnalysis",
 "obj_properties": {"Material": {"YoungModulus": "210 GPa", "PoissonRatio": 0.3}}}

// 3. Add mesh
{"obj_type": "Fem::FemMeshGmsh", "analysis_name": "FemAnalysis",
 "obj_properties": {"Part": "MyObject", "ElementSizeMax": 10}}
```

### Execute custom Python
```python
import FreeCAD, Part
doc = FreeCAD.ActiveDocument
box = doc.addObject("Part::Box", "MyBox")
box.Length = 100
box.Width = 50
box.Height = 25
doc.recompute()
```

---

## Source

- Repo: `freecad-mcp` by neka-nat
- MCP server: `src/freecad_mcp/server.py` (FastMCP + XML-RPC)
- FreeCAD addon: `addon/FreeCADMCP/rpc_server/rpc_server.py`
- RPC port: **9875** (localhost by default)
- Python version: see `.python-version`
- Install: `uvx freecad-mcp` (requires [uv](https://docs.astral.sh/uv/))
