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

For a software thread to be executing there must be an execution unit executing instructions or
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

## Amdhal Law

The overall speedup from improving a part of a system is limited by the fraction of time that part accounts for.

$$S_{\text{overall}} = \frac{1}{(1 - p) + \frac{p}{s}}$$

Where:

- $S_{\text{overall}}$ is the overall speedup of the whole program after the optimization.
- $p$ is the fraction of the original execution time spent in the part being optimized (between 0 and 1).
- $s$ is the speedup factor applied to that part. For example, $s = 1.1$ means the part runs 10% faster.
- $(1 - p)$ is the fraction of execution time that stays unchanged.
- $\frac{p}{s}$ is the new time taken by the optimized part, relative to the original total time.

## A function takes 35% of the profile, but optimizing it speeds the program up end-to-end by only 3%. Why might that be?

According to amdhal law, if we speed up a function that account for 35% of the execution time by 10%, that would only affect the total execution time by 3%. We are not told what is the improvement that the function got but a logical explanation might be Amdhal law.

$$L = T * \lambda$$

## Parallelism

Parallelism means getting more than one unit of work done simultaneously. Parallelism
can be achieved at different levels:

- Instruction-Level Parallelism (ILP): more than one instruction is executed in parallel on the same
core from the same instruction stream. Two ADD are executed on two different ALU in the same core.
- Data-Level Parallelism (DLP): AVX-512, the same instruction is executed on an array of data.
- Thread-Level Parallelism (TLP): more than one instruction streams is executed in parallel. Either
on two distinct cores or on the same core using multithreading.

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

## How would you detect a slow regression of 0.5% per week over several months?

We can make such cases easier to spot by reducing the noise. There are many things we can do to reduce the noise in our performance tests including but not limited to using only bare metal dedicated machines, pin the cores, having nothing else running on the machine and tuning OS parameters.

Once that is there, the noise in our tests should be already under control which makes it easier to spot changes that introduce regressions.

Comparing against a weighted rolling mean is not enough to spot small incremental variations. This is why we have to set SLA and SLO and compare against them. This would catch the regression when they comulatively tip the performance to exceed the SLA and SLO. Which is better than nothing but it might be a long time before that happens.

To catch the regression in time, we can introduce also testing against a known good old build or release which is easy and will catch regression earlier but it's still not perfect.

One step further, tough manual, is to have a dashboard where the results are plotted. Having someone responsible to do a qualitative assessments of the results would help catch this kind of regressions. I have implemented this in my experience. It is still problematic to have someone to allocate time to look at the plots especially if there are many performance tests.

I have read a paper (https://arxiv.org/pdf/2003.00584) by performance engineer at MongoDB that had exactly the same problem and they solved it using a statistical analysis of the result time series. They used a statistical analysis called E-Divisive means which is meant to find the point in the time series of results where there is a statistically significant change. I have not used this in production myself but it sounds promising and if I had this kind of creeping regression cumulating over time I would consider this one.

## Your latency histogram has two peaks, at 50 µs and 200 µs. What do you suspect and how do you investigate?

This situation is referred as: _bimodal execution_ or _bimodal latency_.

It's possible that some class of input triggers one code path and some other inputs trigger a
different code path. So taking the software as a black box, I would first figure out if we can
map the input to the time.

If a given input always gives 200us and another input always 50us then it might not be a performance
problem at all and just different processing. We just need to figure out what is different in the
two inputs.

IF that is not the case, my next suspect is that a hot input might be served in 50us while a cold
input might need to access lower levels of the memory hierarchy which results in the 200us.

We could find an input which we expect to not be hot and measure the latency expecting it to be
around 200us. Doing the same request again we expect 50us.

One more possible culprit is that in production requests might be spiky. If we get many requests at
the same time, the ones that can be served immediately are the 50us ones and the ones that have to
queue and wait for resources are the 200us ones. We can verify this by sending requests ourself in
a spiky manner and see if we can replicate the 50us/200us latency clusters.

## Explain coordinated omission and how you’d fix a closed-loop load generator.

Coordinated omission is when there is an involuntary feedback by the service which makes the
client benchmarking the service slow down.

The trivial one is when the client sends a request to the service and has a sleep interval after the
response is received.
When the service slows down, the requests slow down proportionally making the worst cases latencies
lock better than what they would really be.

One more case is when the client has a finite amount of threads which send blocking requests. As the
service slows down the client can grind to an halt waiting for responses from the service.

One more case is if the service being tested and the client testing it share the same hardware. If
the service is using all the resources, the client is also starved and ends up sending less
requests.

So the first thing to do is to have the client and server use different resources. Then, the
requests have to be send at given interval independently from how long the service takes to respond
and ideally without blocking threads or with a thread pool that is big enough.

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

## A service is fast with one thread, flat with four, and slower with eight. Walk through your diagnosis with specific commands.

The first command one can use to get a big picture are mpstat to look at %sys, %usr, %idle and %iowait and
pidstat to look at voluntary and involuntary context switches.
Starting from these information we can start to form an opinion:

- If CPU is near 100% and there are a lot of involuntary context switches, there is probably an
oversubrsciption of logical threads to physical threads. lscpu can be used to know how many cores
are in the cpu.
- If %sys and %idle grows with the number of threads and there are a lot of voluntary context
switches, it is a signal that threads might be waiting on synchonization primitives like mutexes.
If this is the case, we can use strace to also look at the system calls that are being executed.
If we see a lot of futex, that is one more lead to think that there is a lot of synchronization.
- Finally, if none of the two other cases are true, we might be memory bounded. If there are few
context switches, low IPC and not many futex calls, we are probably memory bounded.

## After a deployment the P99 latency doubles while the CPU stays the same

Assuming that this is coming from the service itself and not from a dependency or from the network.
The first thing I would do is look at the other distributions like the P50. If the P50 did not
shift, only the worst cases are changing. The possible reasons are:

- If we are dealing with a managed language like .NET or Java, my first suspect would be the GC. If
the first one is the case, I would look at the GC counters to see if the amount of GC pauses and
the length of the pauses increased. If this checks, I would check changes in memory allocation or
changes to existing objects.
- If we can exclude GC, my next suspect would be a lock contention. I would use strace to check
what are the most used system call and if we see that the number of futex system call increased,
that might be the reason. In this case we have to look around locks.

If these are not the cases, reagardless if we are in a managed or not langauge:

- One more case that might spike P99, is that the changes broke the cache locality or cache alignment
and once in some requests we might have cache miss on the L3. If we suspect this case, we can use
perf stat to look if cache misses have increased.
- I would use mpstat to look at iowait%. If the CPU did not increase but latency did, we might be
I/O bound and we are waiting for data to come from disk.
- If the number of request handled is not high, the requests received might not be statistically
representative of the workload where the previous P99 was measured. If possible, measure the
previous release on the same requests.
- How did we measure this P99 increase? Could it be that there is a requests spike, the work is
queuing as all the threads are busy?
- Is it possible that thi increase in P99 is transient and is due to starting the new process?
Perhaps, cache have cooled and need to heat again, thread pools have to be populated again, TCP
connections have to be open. One possible option is to wait and see if the latency stabilize itself.

## perf stat shows an IPC of 0.6, many last-level-cache misses and few branch misses. What’s your
## hypothesis and how do you test it?

My hypotesis is poor data locality. When there is a cache miss, a whole cache line is loaded in
the LLC, in addition, the hardware prefetcher which is like a branch predictor but for memory,
tries to figure out the memory access pattern and load the data inthe cache before they are
actually needed.
Still, when the data access pattern is random or difficult to predict, the wrong data migth be
loaded in the cache, and the actual data might still hit a LLC miss.

The text-book example for this case is when traversing a huge graph or a huge tree. In this case we
have no guarantees on the position of the next node in memory and we can't predict what cache line
to bring into memory.

As a result, every time we need to access the next node, we might incurr in a LLC miss and a big
latency. Even if the branch misses are few, this brings the IPC down to 0.6.

To confirm if this is the case, if we have control over the inptu size, we can try to use a smaller
input size that should fit into the cache and sweep it untill it does not fit into the cache
anymore. If we look at the cache misses counters using perf, we should see how we have an increase
of misses as the input size stops fitting into the caches.

If this turn out ot be the case, we can replace general purposes data structures like binary trees
with cache oblivious data strcures like B-Trees, Van Emde Boas trees and the equivalent for graphs.

Finally, 0.6 is an underwhelming amount of instructions retired per cycle for a modern superscalar,
out of order core, but depending on the type of core and the type of workload it could still be
a respectable result.

## A flame graph shows 40% of time in malloc and free. How do you find who’s calling
## them, and what are your fixes from least to most invasive?

This symptoms makes me think that there is a function that allocates and frees memory which is
called in a hot path.
The flame graph should be enough to identify the function by following the callers. If
for some reason it's not enough, we can use perf annotate to see what are the exact lines where
memory is being allocated and freed.

The least invasive fix is to inspect the code and make sure strings, arrays and big data structure,
are being passed by reference and not by value everywhere possible. Passing by value results in the
allocation of another buffer.

If we are using a string or vector, we could clean it and reusing it rather than reallocating it
over and over.

One more fix is to hoist the memory buffer and reuse it every time
the function is called. This would avoid allocating and freeing memory at the expense of having
the buffer always in memory. This is also not thread safe and it would need to be made safe using
locks.

A more invasive fix is to have a memory arena allocated when the process start and get a portion
of the memory arena assigned rather than allocating new memory every time. This has the advantage
that it's guaranteed to be all in user space after the and we don't need to reach for the kernel to allocate memory, we can
also support multiple instances of the function in parallel each of which gets a different section
of the memory arena making it thread safe. The drawback is that this is more complex and invasive
and allocates more memory upfront.

## WTF C++26??

I put C++26 there as a signal that I track the language actively and care about modern idioms. I have to admit it is indeed a "click bait", I do not claim mastery on a brand-new standard.

Here are the modern C++ features I actually use and have reasoned through—and:

unique and shared pointers: what I like is that the programmer needs to be less clever and the code becomes correct by design if shared and unique pointer are used as intended
constexpr and consteval: it improves the ergonomic and make the code much more readable, make the code fail fast, while paying 0 runtime cost.
span:

the feature I am looking the most forward is inplace_vector. In the cases where our vector will grow up to N that is known a compile time, inplace_vector is a drop in replacement to vector which saves dereference and does zero heap allocation which is potentially huge benefits for cache locality and cache alignment

## A UDP receiver drops packets at 200k pkt/s although the network is fine and CPU is at 30%. Diagnose and fix it step by step.

30% on a cpu with 4 cores might mean that one of the cpus is pinned at 100% and cannot process the packets fast enough so 30% alone does not exclude that this is compute bound.

## What is backpressure?

Backpressure in computer science is a mechanism where a downstream component signals an upstream producer or sender to slow down or stop sending data because the downstream stage cannot process or buffer items at the incoming rate.

## What is spinlock, mutex and semaphore?

These are three primitives to control access to shared resources.

- Spinlock: a thread that hits a spinlock that is already taken is left checking the lock in a loop
untill it is released.
- Mutex: a thread that hits a mutex is paused.
- Semaphore: like a mutex but more than one thread can acquire the resource.

Spinlock keeps burning processing, but, it does not require going from user to kernel space. It is
best when the system has multiple phisical cores and the lock is acquired for a short period.
Mutexes are usually adaptive so they work like spinlock for a short time then they actually pause
the thread. Mutexes are more heavy weight, they require switching from user to kernel space (if not
already in kernel), one context switch to pause and one more to resume and potentially it restarts
with cold caches. But if the lock is acquired for a long time it does not burn processing power
like spinlock does.

## You see high system time but few syscalls in strace -c . What else could be burning kernel time?

Some stuff are done in kernel space but are not syscalls. Some offenders might be:

- Page Faults: when memory is allocated and new page are touched there is a page fault.
- Context Switch: if there are a lot of threads and they context switch a lot.
- Memory pressure: when the RAM is full and memory needs to be relcaimed by evicting pages, the
eviction happens in kernel space and is accounted to the process that triggered the eviction.
- Interrupts coming from disk and network

## How do you find a bug or performance regression in the last n commits.

git bisect allows us to mark a good and bad commit and automatically performs a binary search of
the commit where the bug or performance regression was introduced.

We can even add a script that is automatically used to determine whether that is the commit where
the regression was introduced.

## Design a benchmark to compare two implementations of a message queue’s
## enqueue and dequeue path. What do you control, what do you measure, and what do
## you report?

A message queue allows to decouple the producers and the consumers of some information. The enqueue
is the operation done by the producers to add work to the queue and dequeue is done by the consumers.

Before starting any implementation a consideration of what are the goals for the benchmarks needs
to be made. Do we have SLO and we want to check how many messages can the two implementations handle
before breaking these SLO or are we, for instance, interested in the memory consumption under load
or just to the latency when we have low load?

Once we have defined what are our goals, we are interested in understanding how the queue is used
in production. If the user send few very big messages or if the messages are small, if the arrival
rate is spiky or constant and if there are mutliple consumers and producers.

Assuming for instance that we are interested in checking the throughput before we go past a given
P99 latency, that there is only one consumer and one producer and that the load is spiky: I would
create a benchmark where a producer sends messages sending batches of messages of variable sizes at
regular interval in an open-loop
and measure throughput and P99 latency. The test would sweep over different amount of messages
untill the SLO is surpassed. I will then plot of report the P99 for each amount of messages.

## Compare a mutex-protected counter, a std::atomic<int> increment, and per-
## thread counters merged at the end. Predict their relative performance at 1, 8 and 32
## threads.

The mutex protected counter allows only one thread to increment the counter. Assuming it's an adaptive mutex, and assuming there is no other work do done beside incrementing the counter, the other threads will spend most of their time spinning and some of them will also end up sleeping at high threads count. With 32 threads, this will bring the worst utilization effectively serializing all the cores.

atomic<int> uses microarchitectural instructions to atomically read and write the value avoiding race conditions.
This avoid spinning or sleeping like mutex.

When we have many threads and these threads are scheduled on different phisical cores, both mutex and atomics will suffer from frequent cache evictions.
Every time one thread writes to the counter, the copy of the counter in non shared level of the cache for other threads is invalidated and needs to be read from shared cache level.
I expect the atomic to be better than mutex at any thread count except perhaps with only 1 thread where they might perform similarly.

Finally, if each thread has his won counter which is not shared and incremented independently and then reduced to a single value, each thread can get maximum utilization and with 32 threads reducing the counters has a negligible cost.
The only trap to avoid in this case is false sharing. If we truly want max utilization and we are in a processor with thread level parallelism like hyperthreading, when possible, we would get better performances if we could map each thread to a different phisical core rather than having two threads sharing one phisical core.

## ACK and NACK

In a system that sends messages back and fort on a medium that is not realiable, we need a way to
acknowledge message or ask for a retransmission.
Let's give for granted the message index.

We have to possible strategies to acknowledge:
1 - ACK: when we receive a packet, we immediately send an ACK to the sender. The sender has expects
to receive an ACK within a certain time, if the ACK is not received it automatically resends the
packet.
2 - NOACK: when we expect a packet we start a timer, if the tamer expires and we did not receive
the packet yet, we send a NOACK to the sender.

The obvious fault of ACK is that if we send many packets, we can end up with a lot of congestion
just because of ACKs. The positive side is that it recover faster from messages that are not
received.

On the other hand, NOACK takes longer to recover but sends less messages on the medium. Because
NACK can also get lost, the sender needs to keep the data buffered for longer.

A mitigation for ACK, is to not ACK single packets but use comulative ACK and selective ACK. These
are middle point between the two solutions. Now it might still take a bit longer to recover from a
lost packet but still not as much as NOACK while the traffic of ACK is not as bad.

ACK is best for 1 to 1. NACK is best for broadcasting.

## Design a reliable delivery protocol over UDP for one publisher and many
## subscribers. What do you need (sequence numbers, ACKs or NACKs, heartbeats,
## retransmission), and where does it break?

We can steal the sequence number + timestamp idea from TCP. Because there are many subscriber,
we can't rely on ACKs because we would potentially drown the producer of ACK if there are millions
of subscribers. We have to rely on NACKs. This means we need a policy to delete the sent data from
the buffer after a certain period of time when we consider it would be unlikely that a subscriber
did not receive them.

We need the hearthbeat from the producer to the consumers. The hearthbeat tells the consumers what
is the current sequnce number. Without an hearthbeat, the consumer has not way to know that a packet
that needed to receive is not received. Hearthbeat are unreliable and idempotent so even if many are
lost eventually one would land and that signal what is the last packet transmitted.

Where it breaks:

- Potentially the producer might be swamped by NACKs. This can be avoided by adding a random
interval before a NACKs so that not all the subscriber ask for the same packet at the same time and
probably only a few asks for it and is retransmitted to everyone.
- If a subscriber is down for an exceptional long time or if it joins later, we need a way to
retransmit all the data to him.
- Network partition cuts out the consumers.

## SOLID principles

- Single Responsibility Principle: one object should do one thing and one thing only
- Open Close Printicple: an object should be open for extension but closed for modifications. When
    we want to add new features we should be able to do it without changing the existing code.
- Liskov Substitution Principle: we should be able to replace an instance of the base class with a
    derived class and nothing should break. E.g: if Base::Process(int x) accepts negative numbers,
    Derived::Process(int x) should not throw an exception if a negative number is passed.
- Interface Segregation Principle: no client should be forced to depend on methods it does not use.
    Interfaces sould not force methods to implemtn no-op methdos. We should rather have as small as
    possible interfaces.
- Dependency Inversion Principle: High level classes should not depend on low level classes and vice
    versa.

## Favourite Design Pattern

Especially on garbage collected languages, I like to allocate a pool of memory at startup and use
it to allocate small objects there when I can keep track of them and deallocate them myself to
reduce the work of the GC.

## Canary deployment

If the service is deployed over multiple instances, one of the instance is replaced with the new
implementation and gradually starts receiving more traffic.

If there are no errors and the performance are as expected, the share of traffic routed to the
instance AND the number of instances using the same version are increased over time.

This allows to stop a deployment early if there is any problem with the new release.

# Commands for investigation

perf stat ./executable

perf record ./executable
This runs the executable and interrupts the executino many times per second to statistically
measure where time is being spent. Dumps the results in perf.data bydefault.

perf report --sort comm,dso,sym,srcline
to interactivelty explore the report.

To look at locks:
perf lock record
perf lock report
perf lock contention

To look at cache line invalidation:
perf c2c record
perf c2c report

strace -c ./executable
prints a table for each system call

ltrace -c ./executable
like strace but for library code

taskset sets the CPU affinity mask of a process: the set of logical CPUs the kernel is allowed to schedule it on.
To set the mask only to a range of cpus one can use taskset -c 1-9 ./executable

mpstat aka multi processor stat returns some counters on what the processors are doing
mpstat -P 1-9 1 this prints thestat for processors 1 to 9 untill an interruption arrives.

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