<a name="getAdjacentFaces"></a>

## getAdjacentFaces()

Returns the faces adjacent to given faces

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
     normal: point
     edgePoints: point[]
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of faces                                                      |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of face ids (default=FALSE) |

**Example**

```js
api.v1.brep.getAdjacentFaces({ ids: [42, 43] })
api.v1.brep.getAdjacentFaces({ ids: [42, 43], getInfo: TRUE })
```

<a name="getEdges"></a>

## getEdges()

Returns the edges of breps

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     startId: id|VOID
     endId: id|VOID
     start: point
     end: point
     mid: point
     center: point|VOID
     radius: real|VOID
     normal: point|VOID
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of breps / solids / features                                  |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of edge ids (default=FALSE) |

**Example**

```js
api.v1.brep.getEdges({ ids: [solid1, solid2] })
api.v1.brep.getEdges({ ids: [solid1, solid2], getInfo: TRUE })
```

<a name="getEdgesOfFace"></a>

## getEdgesOfFace()

Returns the edges incident to faces

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     startId: id|VOID
     endId: id|VOID
     start: point
     end: point
     mid: point
     center: point|VOID
     radius: real|VOID
     normal: point|VOID
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of faces                                                      |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of edge ids (default=FALSE) |

**Example**

```js
api.v1.brep.getEdgesOfFace({ ids: [42, 43] })
api.v1.brep.getEdgesOfFace({ ids: [42, 43], getInfo: TRUE })
```

<a name="getEdgesOfVertex"></a>

## getEdgesOfVertex()

Returns the edges incident to vertices

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     startId: id|VOID
     endId: id|VOID
     start: point
     end: point
     mid: point
     center: point|VOID
     radius: real|VOID
     normal: point|VOID
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of vertices                                                   |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of edge ids (default=FALSE) |

**Example**

```js
api.v1.brep.getEdgesOfVertex({ ids: [42, 43] })
api.v1.brep.getEdgesOfVertex({ ids: [42, 43], getInfo: TRUE })
```

<a name="getElementInfo"></a>

## getElementInfo()

Returns detailed geometric information of brep elements

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: {
     position: point|VOID
     startId: id|VOID
     endId: id|VOID
     start: point|VOID
     end: point|VOID
     mid: point|VOID
     center: point|VOID
     radius: real|VOID
     normal: point|VOID
     edgePoints: point[]|VOID
   }[]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param     | Type                                         | Description                     |
| --------- | -------------------------------------------- | ------------------------------- |
| param.ids | <code>Array&lt;(string\|real\|id)&gt;</code> | ids of vertices / edges / faces |

**Example**

```js
api.v1.brep.getElementInfo({ ids: [42, 43] })
```

<a name="getElementType"></a>

## getElementType()

Returns the topology and geometry types of an element

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: { topologyType: string, geometryType: string }[]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param     | Type                                         | Description                             |
| --------- | -------------------------------------------- | --------------------------------------- |
| param.ids | <code>Array&lt;(string\|real\|id)&gt;</code> | ids of vertices / edges / loops / faces |

**Example**

```js
api.v1.brep.getElementType({ ids: [42, 43] })
```

<a name="getFaces"></a>

## getFaces()

Returns the faces of breps

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
     normal: point
     edgePoints: point[]
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of breps / solids / features                                  |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of face ids (default=FALSE) |

**Example**

```js
api.v1.brep.getFaces({ ids: [solid1, solid2] })
api.v1.brep.getFaces({ ids: [solid1, solid2], getInfo: TRUE })
```

<a name="getFacesOfEdge"></a>

## getFacesOfEdge()

Returns the faces incident to an edge

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
     normal: point
     edgePoints: point[]
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of edges                                                      |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of face ids (default=FALSE) |

**Example**

```js
api.v1.brep.getFacesOfEdge({ ids: [42, 43] })
api.v1.brep.getFacesOfEdge({ ids: [42, 43], getInfo: TRUE })
```

<a name="getFacesOfVertex"></a>

## getFacesOfVertex()

Returns the faces incident to vertices

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
     normal: point
     edgePoints: point[]
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of vertices                                                   |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of face ids (default=FALSE) |

**Example**

```js
api.v1.brep.getFacesOfVertex({ ids: [42, 43] })
api.v1.brep.getFacesOfVertex({ ids: [42, 43], getInfo: TRUE })
```

<a name="getLoopsOfFace"></a>

## getLoopsOfFace()

Returns the loops of faces as objects with outerLoop and innerLoops

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: {
     outerLoop: id[]|{
       id: id
       startId: id|VOID
       endId: id|VOID
       start: point
       end: point
       mid: point
       center: point|VOID
       radius: real|VOID
       normal: point|VOID
     }[]
     innerLoops: id[][]|{
       id: id
       startId: id|VOID
       endId: id|VOID
       start: point
       end: point
       mid: point
       center: point|VOID
       radius: real|VOID
       normal: point|VOID
     }[][]
   }[]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

result[faceIndex].outerLoop = array of edge IDs forming the outer boundary
result[faceIndex].innerLoops = array of arrays of edge IDs, one per hole

| Param           | Type                                         | Default            | Description                                                       |
| --------------- | -------------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of faces                                                      |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of edge ids (default=FALSE) |

**Example**

```js
api.v1.brep.getLoopsOfFace({ ids: [42, 43] })
api.v1.brep.getLoopsOfFace({ ids: [42, 43], getInfo: TRUE })
```

<a name="getTangentContinuation"></a>

## getTangentContinuation()

Returns, for each given edge, the ordered chain of tangentially continuous (G1 smooth) edges that
extend the edge in both directions. The chain includes the given edge itself. Walking stops at a
vertex as soon as more than one adjacent edge is tangent, so the continuation stays unique.

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     startId: id|VOID
     endId: id|VOID
     start: point
     end: point
     mid: point
     center: point|VOID
     radius: real|VOID
     normal: point|VOID
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param                  | Type                                                                                                        | Default            | Description                                                                                                                                                                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| param.ids              | <code>string</code> \| <code>real</code> \| <code>id</code> \| <code>Array&lt;(string\|real\|id)&gt;</code> |                    | a single edge id (normal case) or an array of edge ids                                                                                                                                                                                                           |
| [param.angleTolerance] | <code>real</code>                                                                                           |                    | maximum angle in radians between the tangents of two adjacent                                                                                                                                                                                                    |
| [param.getInfo]        | <code>boolean</code>                                                                                        | <code>FALSE</code> | a flag to return element info instead of edge ids (default=FALSE) edges to still count as a smooth (tangent) continuation. Defaults to a small epsilon so only truly tangent edges are returned; increase it to also catch near-tangent / visually smooth edges. |

**Example**

```js
api.v1.brep.getTangentContinuation({ ids: 42 })
api.v1.brep.getTangentContinuation({ ids: [42, 43] })
api.v1.brep.getTangentContinuation({ ids: 42, angleTolerance: 0.2618 })
api.v1.brep.getTangentContinuation({ ids: [42, 43], getInfo: TRUE })
```

<a name="getVertices"></a>

## getVertices()

Returns the vertices of breps

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                         |
| --------------- | -------------------------------------------- | ------------------ | ------------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of breps / solids / features                                    |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of vertex ids (default=FALSE) |

**Example**

```js
api.v1.brep.getVertices({ ids: [solid1, solid2] })
api.v1.brep.getVertices({ ids: [solid1, solid2], getInfo: TRUE })
```

<a name="getVerticesOfEdge"></a>

## getVerticesOfEdge()

Returns the vertices incident to edges

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                         |
| --------------- | -------------------------------------------- | ------------------ | ------------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of edges                                                        |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of vertex ids (default=FALSE) |

**Example**

```js
api.v1.brep.getVerticesOfEdge({ ids: [42, 43] })
api.v1.brep.getVerticesOfEdge({ ids: [42, 43], getInfo: TRUE })
```

<a name="getVerticesOfFace"></a>

## getVerticesOfFace()

Returns the vertices incident to faces

**Kind**: v1.brep function  
**Returns**: <code>object</code> - object containing result and optional messages

```
{
  result: id[][]|{
     id: id
     position: point
   }[][]
  messages?: { message: string, level: real, code: real, api: string }[]
  maxLevel?: real
}
```

| Param           | Type                                         | Default            | Description                                                         |
| --------------- | -------------------------------------------- | ------------------ | ------------------------------------------------------------------- |
| param.ids       | <code>Array&lt;(string\|real\|id)&gt;</code> |                    | ids of faces                                                        |
| [param.getInfo] | <code>boolean</code>                         | <code>FALSE</code> | a flag to return element info instead of vertex ids (default=FALSE) |

**Example**

```js
api.v1.brep.getVerticesOfFace({ ids: [42, 43] })
api.v1.brep.getVerticesOfFace({ ids: [42, 43], getInfo: TRUE })
```
