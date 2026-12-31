---
title: Notes on Euclidean Geometry
layout: post
permalink: /geometry/
math: true
section: math
---

# Lines

Two rects that have equal slope will either be the same rect or never meet. These are also named
parallel rects ($\parallel$). If we sample the distance of the two rects at any point on the plane they will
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

A transversal is a line that intersects two parallel lines at different points.
When this happens:

- Angles in the same matching corners are congruent.
- Consecutive angles are supplementary ($180 \degree$)
- Alternate interior angels and alternate exterior angels are supplementary ($180 \degree$)

Given a point $c$, if we draw all the points at distance $x$ from $c$, we end up with a circle.

Two lines are congruent ($\cong$) when they have the same exact size and shape. They can be mapped
on one on top of each other just by using translation and rotations.

Two lines are said to bisect each other when they intersect at a point tha is the midpoint of both
segments.

# Vertical and adjacent angles

<img src="{{ '/assets/geometry/vertical_adjacent_angles.png' | relative_url }}" alt="Vertical angles and adjacent angles">

# Triangles

Two triangles are said similar when their angles and proportions are the same.

The Angle-Angle similarity states that when two angles of a tringle are congruent to two angles of
another triangle, the two triangles are congruent.

Proof: Given that the sum of the angles of a trinagle needs to be $180 \degree$, fixed two angles
$\angle X$ and $\angle Y$ the only possible value of $\angle Z$ is
$\angle Z = 180 \degree - \angle A - \angle X$.

# Parallelograms

$$ Squares \subset Rectangle \subset Parallelograms$$
$$ Squares \subset Rhombuses \subset Parallelograms$$

A planar figure is a Parallelogram if it has two pairs of opposide parallel side.

To prova that a figure is a parallelogram we can use:

- Both pairs of opposite sides are parallel
- Both pairs of opposite sides are congruent
- One pair of opposite side is both parallel and congruent
- Diagonals bisect each others

If the diagonals are perpendicular. Then it's a Rhombus.
If the diagonals are congruent. Then it's a Rectangle.

One more way to distinguish a Rectangle from a rhombus is that a Rectangle has 4 right angles while
the rhombus does not.

If it has four $90 \degree$ angles, it's a square.

A square is a particular type of rectangle or Rhombus where the 4 sides are congruent.
