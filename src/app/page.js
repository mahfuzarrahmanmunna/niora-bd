import Image from "next/image";
// import ImageSlider from "./components/ImageSlider/ImageSlider";
import PopularProduct from "./components/PopularProduct/PopularProduct";
import AllProducts from "./components/AllProducts/AllProducts";
// import AllCategoryPage from "./components/Category/AllCategoryPage";
// import CategoryPage from "./category/[slug]/page";
import CategoriesSection from "./components/Category/AllCategoryPage";
import Link from "next/link";
import ImageSlider from "./components/ImageSlider/ImageSlider";

export default function Home() {
  return (
    <div className="">
      <ImageSlider />
      {/* <AllCategoryPage /> */}
      {/* <CategoriesSection /> */}
      {/* <CategoryPage /> */}
      <div className="">
        <PopularProduct />
      <AllProducts />
      </div>

    </div>
  );
}
