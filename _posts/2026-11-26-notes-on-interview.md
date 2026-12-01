---
title: Notes on Interview Questions
layout: post
permalink: /interview/
math: true
section: math
hidden: true
---

This is a list of questions I should be comfortable answering before any performance interview:

## What is a process?

A program is statically represented on the disk. When the program is executed, the running instance
in memory is called a process.

A process has: virtual address space, one or more threads, each of which with his own execution
state (PC, register file) and kernel resources (files, sockets, ...).

## What are the latencies of registers, L1, L2, L3 cache, access to RAM and access to SSD?

Accessing a register takes $t = \frac{1}{f}$ seconds, where $f$ is the core frequency. Assuming a
modern core at 5GHz, this results in 0.2 nanoseconds. Accessing L1 cache is around 1 nanosecond or
5 cycles, L2 is around 5 nanoseconds or 25 cycles, L3 is 10 nanoseconds or 50 cycles, accessing RAM
is in the order of hundreds of nanoseconds and modern M.2 SSDs are in the order of 100
microseconds.

Unit conversions, for 1 second:

| Seconds | Milliseconds | Microseconds | Nanoseconds |
|---------|--------------|--------------|-------------|
| 1       | 1.000        | 1.000.000    | 1.000.000.000 |

## What is a cache line?

Reading the data from memory takes a very long time. So rather than reading one byte at a time,
historically, we have been designing processors to read a sequence of data. This is to leverage
spatial locality.
One cache line is one of these fixed-size blocks.

In modern hardware it's 64 bytes.

## Why cache alignment is important?

An object is said to be aligned when its address starts on a multiple of 64. Alignment is important
because if the object sprawls among more than one line, we might need to go to memory twice or more
every time we read fields of the object.

If we are iterating over an array of objects, and this cost could easily dominate the iteration time.

Sometimes this can be fixed by aligning the objects, some other times by making them smaller.

## Explain spatial locality versus temporal locality with a concrete data structure example.

The cache is a limited resource, so we want to be careful with what we keep in it. To decide what
to keep, two principles are used:

Spatial locality: when we access an address, often we end up accessing the following address as well.

Temporal locality: when we have accessed one address, we often end up accessing it again soon.

For instance, we have an std::vector<int32_t> and we do multiple linear searches on it: when we
access the first element, also the first 16 elements are brought in so for the first 16 elements
we have to pay the cost of going to memory only once. Because our multiple linear searches always
start from the first element, if the searches are short the first 16 elements stay hot in the cache
and are never evicted.

## Compare SCHED_OTHER (CFS/EEVDF), SCHED_FIFO, and SCHED_RR in Linux.

SCHED_FIFO: first in first out. Tasks are not pre empted by time but just by priority or when a task
finishes.

SCHED_FF: tasks are assigned a time slice and they execute untill they finish or untill the time
slice is exhausted. All the threads of same priority have the same amount allocated.

SCHED_OTHER: try to fairly assign cpu time to tasks weighting them by niceness values.

## What is thread pool oversubscription, and how do you size a compute-bound vs. I/O-bound thread pool?

A thread pool is oversubscribed when there are more threads in the pool than phisical threads.

You can greatly oversubscribe I/O-bound thread pools because threads will be asynchronously waiting
most of the time anyway but oversubscribing a compute bound pool brings problems:

1 - As more thread exists, the thread are time sliced and context switched.
2 - More threads are competing to get their data into the cache -> more miss and evictions.

## What is throughput?

Throughput is the number of requests or tasks a system is capable of doing in
time interval.

Evaluating for throughput alone without accounting for the latency and elasticity can make for bad optimization.

## What is latency?

Latency is the time taken by a system to complete a request from start to end.
It is rarely the case that two requests have the exact same latency. Usually,
latency follows a distribution. Depending on the specific case, we might
be interested not in the latency of a single request but at how the latency distributes so to the tail latency.

p99 is the cutoff latency that separates the best 99% of the requests from the 1% slowest requests.
p50 is the cutoff latency that separates the best 50% from the 50% slowest requests. This is also the median latency.

## What is elasticity?

Elasticity measures the increase in throughput or latency proportional to resources scaling.

The elasticity can be horizontal (adding more nodes) or vertical (adding more resources).

## Resource Efficiency

Throughput gains are only efficient if resource utilization remains optimal. This includes metrics such as CPU load, memory consumption, I/O disk.

## Little Law

Given a system that satisfies requests, the average number of requests that are in the system ($L$) are given by the number of requests satisfied in a time interval ($T$) times the median time to process the request ($\lambda$).

$$L = T * \lambda$$

## When you inherit a system that is "slow" with no baseline metrics, what is your exact step-by-step triage methodology from minute zero?

I first define slow: what is the process, the endpoint, the job, etc., that is slow, and what is the
metric they used to define slow.

Once we have an idea of what the problem is, the first thing I would do is to look at the
environment where the software is running. If it is deployed on a physical machine, maybe the
software is using all the ram and causing swapping; if it's a VM, we might need to investigate
a busy neighbor.

Once we make sure that the problem is with the software itself and have isolated the problem, we have
to find a sensible metric to create a baseline and find a representative input.
If the service uses too much memory, we can look at the memory footprint. If it takes too long,
we can think about measuring the latency percentiles.

The next step might be profiling the software to get a clear understanding of what it is
spending time doing: look at the metrics and CPU counters to find obvious culprits.


----

TODO: detect and fix cache alignment problems using perf.