import { ObjectId } from "mongodb";
import { notFound, permanentRedirect } from "next/navigation";
import { dbConnect } from "@/lib/dbConnect";
import { productHref } from "@/lib/product";

// Old product address: /products/<id> → /product/<slug>
export default async function OldProductPage({ params }) {
  const { id } = await params;
  const collection = await dbConnect("products");
  const product = await collection.findOne(
    ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { $or: [{ id }, { slug: id }] },
    { projection: { slug: 1, name: 1, brand: 1 } }
  );
  if (!product) notFound();
  permanentRedirect(productHref(product));
}
