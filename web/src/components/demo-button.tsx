import { Button } from "@/components/ui/button";

// Story 1.2 临时组件：验证 React island hydration（onClick 在 React 里执行）。
// Story 1.7 删除 _design-test.astro 时一并删除此文件。
export function DemoButton() {
  return (
    <Button onClick={() => alert("clicked from React island ✓ hydration works")}>
      点我（应弹 alert）
    </Button>
  );
}
