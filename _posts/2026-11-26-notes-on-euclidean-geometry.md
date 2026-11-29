---
title: Notes on Euclidean Geometry
layout: post
permalink: /geometry/
math: true
section: math
---

Two rects that have equal slope will either be the same rect or never meet. These are also named
parallel rects. If we sample the distance of the two rects at any point on the plane they will
always have the same distance.

If two rects have different slopes, on an infinite plane they will eventually intersect and are
therefore non-parallel.

Given that the rects have slope $m_{1}$ and $m_{2}$, when the slopes are negative reciprocal, they
form a $90^\circ$ degree.
Two slopes are negative reciprocal when:

$$m_{1} * m_{2} = -1$$$

In this case, the two rect are also called perpendicular.
If we add apoint $B$, the straight line might exists or not. If it does, these points are called
colinear. If not, they are non colinear.

If we refers to the infinite line passing by the two points, we talk about
Given two points $A$ and $B$, there is always a straight line which passes by both points.

When we refer to the _line_ $\overleftrightarrow{AB}$, we refer to the whole infinte line.
If we talk about _segment_ $\overline{AB}$, we refer to the part between $A$ and $B$, both included.
If we talk about _ray_ $\overrightarrow{AB}$, we refer to the part of the line that starts in $A$,
goes through $B$ and continues infinitely.

<p>Line, segment and ray on one plane. Their starting points are $A=(1, y)$, $(1, y-1)$ and $(1, y-2)$, and their second points are $B=(5, y+2)$, $(5, y+1)$ and $(5, y)$.</p>
<canvas id="plane-canvas" width="300" height="180" style="box-sizing: border-box; border: 3px solid #cbbec2; max-width: 100%;" aria-label="Line, segment and ray on one plane"></canvas>
<script src="{{ '/assets/geometry/lines.js' | relative_url }}" defer></script>


Given a point $c$, if we draw all the points at distance $x$ from $c$, we end up with a circle.