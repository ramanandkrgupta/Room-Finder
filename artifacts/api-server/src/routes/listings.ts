import { Router, type IRouter } from "express";
import { db, listingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { insertListingSchema } from "@workspace/db";

const router: IRouter = Router();

router.get("/listings", async (req, res) => {
  try {
    const { type, gender, minPrice, maxPrice, furnished } = req.query as Record<string, string>;
    let rows = await db.select().from(listingsTable);
    if (type) rows = rows.filter((r) => r.type === type);
    if (gender && gender !== "any") rows = rows.filter((r) => r.genderPreference === gender || r.genderPreference === "any");
    if (minPrice) rows = rows.filter((r) => parseFloat(String(r.price)) >= parseFloat(minPrice));
    if (maxPrice) rows = rows.filter((r) => parseFloat(String(r.price)) <= parseFloat(maxPrice));
    if (furnished !== undefined) rows = rows.filter((r) => r.furnished === (furnished === "true"));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch listings" });
  }
});

router.get("/listings/:id", async (req, res) => {
  try {
    const rows = await db.select().from(listingsTable).where(eq(listingsTable.id, req.params.id));
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch listing" });
  }
});

router.post("/listings", async (req, res) => {
  try {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 6);
    const data = insertListingSchema.parse({ ...req.body, id });
    const rows = await db.insert(listingsTable).values(data).returning();
    res.status(201).json(rows[0]);
  } catch (err: any) {
    res.status(400).json({ error: err.message || "Invalid data" });
  }
});

router.put("/listings/:id", async (req, res) => {
  try {
    const rows = await db
      .update(listingsTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(listingsTable.id, req.params.id))
      .returning();
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to update listing" });
  }
});

router.delete("/listings/:id", async (req, res) => {
  try {
    await db.delete(listingsTable).where(eq(listingsTable.id, req.params.id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

export default router;
