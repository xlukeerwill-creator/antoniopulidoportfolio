import "./blog.css";
import BlogFooter from "@/components/blog/BlogFooter";
import { editorialFonts } from "./editorial-fonts";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`blog-theme ${editorialFonts}`}>
      {children}
      <BlogFooter />
    </div>
  );
}
