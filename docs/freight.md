# Which shipment matches this receipt?

A driver returns a signed receipt. One digit in the shipment ID is hard to read. A dispatcher has the scan, a carrier name and a delivery date. Would you use the closest match to update dispatch? Would you use it to pay the carrier?

[Open Freight operations](https://driftframestudios.com/?view=engineering&topic=methods&example=receipts) in the Engineering guide.

## Separate the two errors

Optical character recognition (OCR) turns the scan into text. Compare the extracted shipment ID with a verified transcription after applying the same formatting rules to both. A wrong digit here points to the scan or text extraction.

Search uses the available fields to find candidate shipments. Under **Recall at top N**, N is how many candidates a dispatcher can inspect. For receipts with one verified shipment, record a hit if that shipment appears in the first N results. The share of receipts with a hit is **Hit@N**. Keep receipts with no matching shipment in a separate group. A perfect transcription can still lead to a missed match if a filter excludes the right shipment.

## Compare two policies

Choose **Show on cube** to follow the decisions. **Combine records** connects the scan to dispatch data. **Filter first** narrows the candidates. The last decision depends on what a match permits. **Done** returns to the reading.

Open **Preview setup and funding**. Compare **Update dispatch**, where a dispatcher checks uncertain matches, with **Release payment**, where someone checks and authorizes every match. These are example policies for this pilot.

![The payment policy requires 400 hours of checking against 48 funded hours each month.](images/funding.webp)

The team already funds some of the checking time. **Cost and funding** values all the work and shows how much more the pilot needs. Change the paid checking pace to see whether the team could cover the extra work with its existing hours. Use the team's observed pace when you have it.

**Use this setup** applies the cube choices and assumptions together. Finish or cancel a pending edit in **Human work** or **Cost and funding** first. **Change setup** opens the comparison again. **Undo setup** brings back the previous decision even after you inspect another turn.

## Read the evidence on the cube

Choose **1 · Combine records** above the cube to return to the first decision. Select the **Combine records** square on the cube, open **Compare records** and choose **Evidence**. The dispatcher has the original scan and the manifest. **Check** identifies the fields that must agree. **See implementation and checks** opens a shallow panel at the end of that path. **Back** returns to the activity.

On a phone, swipe a piece to turn a row or column. Swipe beside the cube to scroll. The buttons under **Turn a slice** do the same turns. The arrows beside **All areas** change questions. **Read the matrix** presents the options as a table.

For a guided rehearsal, open **Guide** and choose **Try a row turn** under **Questions** on a phone. Choose a highlighted square, then **Turn back**. **Rejoin** returns to the demonstration after a detour.

## Give a colleague the right information

- **Browser address** opens the current view and choice. Use it to send someone straight to an engineering topic.
- **Rules and sharing** can copy a decision link that opens on the cube or save a scenario file. Links use the example figures by default. Include accepted assumptions only when everyone who receives the link can see them.
- **Showcase** enlarges the cube or matrix for a call. Save an image when the audience needs a snapshot.
- **Save for this browser** keeps a decision for 24 hours from workspace creation on a configured host. Anyone using that browser profile on the same site can open it during that time.

[How links carry assumptions](view-links.md) · [Developer guide](development.md) · [Knowledge base](README.md)
