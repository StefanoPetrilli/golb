---
title: Notes on Interview Questions
layout: post
permalink: /interview/
math: true
mermaid: true
section: math
hidden: true
---

This is a list of questions I should be comfortable answering before any performance interview:

## What is a process?

A program is statically represented on the disk. When the program is executed, the running instance
in memory is called a process.

A process has: virtual address space, one or more threads, each of which with his own execution
state (PC, register file) and kernel resources (files, sockets, ...).

```mermaid
graph TD
    P["Process<br/>a running instance of a program"]
    P --> VAS
    P --> KERNEL

    subgraph VAS["Virtual address space (what the program sees)"]
        direction TB
        STK["Stacks, one per thread<br/>local variables, call history (private)"]
        HEAP["Heap and shared libraries<br/>dynamic memory (new / malloc), shared code"]
        DATA["Data and BSS<br/>global and static variables (shared)"]
        TEXT["Text (code)<br/>compiled instructions (read-only)"]
        STK ~~~ HEAP ~~~ DATA ~~~ TEXT
    end

    subgraph KERNEL["OS bookkeeping (kernel space)"]
        direction TB
        PCB["Process Control Block (the house deed)<br/>PID, memory map (page table), open files and sockets"]
        T1["Thread 1 state<br/>TID, status: Running, registers"]
        T2["Thread 2 state<br/>TID, status: Waiting, registers"]
        PCB --> T1
        PCB --> T2
    end
```

## What is a thread?

We need to make a distinction between phisical threads and software threads.

Physical threads represent an physical execution context (registers, PID, PC, pipeline) in the CPU.

Software threads are the book keeping that the OS keeps (stack, heap, PC, register file, etc ).

For a software thread tobe executing there must be an exdcutino unit executing instructions or
some other resources doing some work (e.g. I/O operation from disk).

It is useful to have multiple sw threads even in a single threaded machine in order to keep the cpu
busy when one thread is doing I/O operations.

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

## What do ⁠ -O0 ⁠, ⁠ -O2 ⁠, ⁠ -O3 ⁠, ⁠ -march=native ⁠, LTO and PGO each change? Which would you benchmark with, and what risks come with them?

-O represent the optimization level. Each compiler decides what optimization apply depending on the
optimization level passed. There is not fixed rule on what are the optimizations applied for each
level, but, as a rule of thumb, the compilation time is going to progressively increase from 0 to 3,
the performance is expected to increase from 0 to 3 even tough this is not necessarly true,
the binary size is going to grow from 0 to 3.

In -O0 minimal optimizatinos are applied and the compilation time is expected to be fast, this is
also the optimization level that is most adapt to debugging.

The optimization that can be applied in the compilatino are: inlining, vectorization.

I would run my benchmark with the same optimization level that is used in production which is
generally O2 or O3. I would also consider checking if O2 or O3 are faster as part of the validatino
pipeline.

-march=native tells the compiler to use the optimization specific of the hardware where it is compiling.
One can select a specific architecture if the one where the program is going to run is different
from where it is being compiled.

PGO is Profiler-Guided Optimization: the compiler only has available compilation time informations.
If we have some input that are representative of the real workload, we can instrument the program
and run it in these inputs to give the compiler more informations. With that, the compiler will
have more information and possibly be able to make better decision in the compilation.
The risk is, that if the sample workload differs from the real workload or if the real workload
changes, these decision might reveal the wrong ones. It increases complexity.

## How do you use Compiler Explorer to check whether a function was inlined or vectorized? What does ⁠ restrict ⁠ tell the compiler?

I compile the code using the same flags and variables that I would use in production, I go to the
functino or region of the code I am interested in and I see if the code was inlined, or, if there
are vectorization instructions which suggest vectorization.

restrict tells the compiler that no other pointer is going to aliase with a pointer. This means that
the compiler can keep the referenced values in a register and does not need to look at the value
again to check if someone modifie the value.

## A 10M-element ⁠ push_back ⁠ loop is slow. What's happening and how do you fix it? Compare ⁠ map ⁠, ⁠ unordered_map ⁠ and a sorted flat vector for 1M lookups, and say what a bad hash does.

Unless the programmer already took care of it, by default the vector is given a container of 0 size.
When the container the allocated memory is filled with objects, more memory needs to be
allocated. The whole container needs to be written somewhere else
in a contiguous memory region which means that a huge amount of memory needs to be allocated and the
content of the old memory needs to be mem copied.

If we already know we are going to insert N elements, we can expand the container by using:

vec.reserve(N)

this avoid having to request more memory. If we know the size at compile time (and this is easier
in modern c++ with metaprogramming) we can instead use an array and index rather than push_back.

If we have contiguous data and we need to address it, probably vector is the best one becuase it
costs nothing and if we end up accessing contiguous regions we benefit from cache locality.

unordered_map uses a hash function which has a constant cost but still a cost and does not benefit
from cache locality.

map uses a red-black tree and keeps the element in a tree which means that any search costs a tree
traversal which is asyntotically O(log n).

A bad hash will generate collisions. There are attack that make finding an element cost O(n).

## Two threads each increment their own counter, but the counters sit next to each other in memory, and the program scales negatively. Explain it at the cache-coherence level, fix it, and say how you'd verify.

The counters share the same cache line and each might be on different physical cores, so the L1/L2
whihc is not shared keeps being evicted from the other core as one modify his own counter.

You can pad one counter so that they end up in two different cache line.

Run perf stats and look at the cache misses.

## What is eBPF?

It's like a kernel module wich is written in a subset of C or Rust and that goes through a
verifier and a jit compiler before being mounted into a sandobox in the kernel.

One advantage is that it cannot crash the kernel because of the verification and sandbox.

Another advantage is that we can attach an eBPF probe to a binary that is already running without
stopping nor recompiling it.

if we are trying to measure syscall and stuff that already happens in the kernel, eBPF is the
best because it spares the kernel to user space jump. If we are measuring stuff happening
in the user space, we have to pay the kernel to user space jump so it's not that
attractive anymore.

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

## What is QoS?

Quality of Service, defines the priority each workload needs to be given so that the most important
workloads performance are not degraded. It also defines how the resources are allocated to different
workloads or users.

## What is SLA?

Service Level Agreement, is a contractual agreement on how the software or service is going to work.
In the case of cloude services, it contains for instance, the percentage of time a service should be
reachable, or, how long the service should take to do a given task.

If these are breached, compensations might need to be given to clients.

## What is an Environment Variable?

An environment variable is a pair of string where the first is the name of the variable and the
second is the value associated with it.

When a process is created, it inherits all the environment variables from the process that started
it and has a copy of the variables in the private address space.

## When we have performance tests running in the CI, how do we minimize false positive?

The bare minimum is having a controlled environment. For instance, avoid using VMs that run on
shared metal (GH runners) OR that run other workloads apart from the performance tests.

Set percentage threshold AND constant threshold. Throw a warning like a comment on the PR when one of the two
is passed and only fail the gate when both thresholds are passed. This takes care of fast
benchmarks where if we go from 5ms to 6ms we have a 20% increase, but, realistically that change is
just noise.

Another case where there should be an hard file is anytime the measures surpass the expected QOS
metrics.

Rather than comparing the single data point, use weightet rolling average of the last runs.

This should take care of 90% of the cases. But, if still getting false positive, statistical tests
like the _Man-Witney U_ can be used to distinguish if the changes in the measured distribution of
values is statistically meaningfull or if it can be attributed to noise.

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

## WTF C++26??

I put C++26 there as a signal that I track the language actively and care about modern idioms. I have to admit it is indeed a "click bait", I do not claim mastery on a brand-new standard.

Here are the modern C++ features I actually use and have reasoned through—and:

unique and shared pointers: what I like is that the programmer needs to be less clever and the code becomes correct by design if shared and unique pointer are used as intended
constexpr and consteval: it improves the ergonomic and make the code much more readable, make the code fail fast, while paying 0 runtime cost.
span:

the feature I am looking the most forward is inplace_vector. In the cases where our vector will grow up to N that is known a compile time, inplace_vector is a drop in replacement to vector which saves dereference and does zero heap allocation which is potentially huge benefits for cache locality and cache alignment

## How do you find a bug or performance regression in the last n commits.

git bisect allows us to mark a good and bad commit and automatically performs a binary search of
the commit where the bug or performance regression was introduced.

We can even add a script that is automatically used to determine whether that is the commit where
the regression was introduced.

# WAR STORIES

## Rule engine

This was a green field project. The software already had a rule engine but it was legacy and not
flexible enough to support the new use cases that the user were demanding.

The core of the rule engine uses an algorithm called RETE aglorithm that is the state of the art
algorithm for rule evaluation. The open challenges were more regarding scaling horizontally while
also supporting statefull rules.

This service is not interactive but batch, still, the user expects to be notified if something
that needs his attention happens in a timely manner. So the SLO (service level objective) was to
optimize for throughput and for latency that is less than 1 second.

The first step we did was to identify the metrics we cared about, then create a dashboard using
DataDog and create nightly performance tests which are executed before every PR merge and every
night on main.

The first obstacle we encountered is that the runners we were using for our CI/CD were VMs and we
had little control over the execution environment. This was resulting in results all over the place.
I switched to a dedicated server and the measures started making sense.

One of the first failures we were handlind, given the very high amount of input data and given that
.NET is a managed language were garbage collections pauses that would be very long and often
be the cause of failing the SLO.

I pushed to replace the validation that was scattered within the service with parsing at the
boundaries. Rather than moving around weak types like stirngs, I proposed to create strongly typed
objects and parse the incoming string into these objects.
Once that was done, which already gave us a big speed up, we also started passing Span and ReadOnlySpan
inside the service to avoid allocating again strings or sub-arrays.

We also used a MemoryPool to allocate string buffers so we could manually deallocate the stirngs
when we finished processing the corresponding incomign fact to reduce the work of the GC.

## LLVM-MCA in research group

In the first year of my master I secured a research scholarship as a research assistnt. The group
was working on a paper on compilers. They needed to know the heuristics that govern predication
and speculatino on ARM processors.

Predication instructions avoid a branch by replacing it with a multipilcation or other arithmetic
instructions.

An example of predication in high level code:

int sum_odd = 0;
for (const auto& v : array) {
  sum_odd += v * (v % 2);
}

but predication is also at instruction level:

in arm assembly the classical example is CSEL which apart from the address to move, also
take a flag and only does the move if the flag is positive.

The compiler needs to constantly decide whether predication or speculation (using the branch
predictin) would yield better results in a piece of code.

Obviously, the compiler does so at compile time so the informatinos available are limited.

During my effort, I could write many microbenchmarks and identify various situations where the
compiler would reliably yield sub optimal assembly.

For instance, one case where the predication would beat speculation is when the branch predictor
cannot learn the check behaviour (for instance, when the variable in the if is just a random
variable).

This was before LLMs, so understanding why LLVM decided to compile a piece of code using
predication or not, required opening the code and investigating thousands of line and piecing
toghether comments scattered in the code.

Microbenchmarks are also difficult to measure and sensitive to other workloads running on the
same machine, and they require to have processors of the specific architecture we wanted to measure.
So eventually we also involved LLVM-MCA which is a microarchitecture simulator to have more
deterministic benchmarks.

LLVM-MCA has a model of how various architectures work, they have some estimation of how many cycles
each instruction takes and how the pipeline works in order and out of order. LLVM-MCA takes the
assembly and runs it through this simulator to deterministically tell what is the optimistic
amount of cycle the assembly will need assumign that no pre emption and os on happens.

The goal was to find better heuristics for compilation. I have left the project when I finished my
first year of the master to start working at the job where I am currently working and I am not
aware of how this project evolved.

----

## What does '&' do in C?

## What does '*' do in C?




TODO: detect and fix cache alignment problems using perf.