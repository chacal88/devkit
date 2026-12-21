# Implementation notes, phase 2

Three places where the code goes beyond what design.md D-10 and D-9 say; none changes a requirement, scenario or acceptance criterion. The review reads them as claims about the code.

1. `orderReady` r3 (the remote place rule) adds the item's own pending order back to the places read there, as the local rule already does (`own = 1` when the order exists, the far side has not taken it up and it is fresh). Without it, a redo (r5) of an order not yet taken up would be refused for as long as the far side's `taken` counts that order, on a machine with one place.
2. `wakeDue` for a remote id uses only the wake key the far side reports: the local check "the order is not taken up, so its own message is the turn's" reads `order.claimedAt`, which stays null here for a remote item because the claim happens in the far run file.
3. A remote answer whose `load` or `taken` is not a number is read as a silent machine (`roadmap-order-machine-silent`), with the error text "the answer holds no load and places".
