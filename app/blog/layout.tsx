import "./blog.css";
import BlogFooter from "@/components/blog/BlogFooter";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="blog-theme">
      {children}
      <BlogFooter />
    </div>
  );
}
