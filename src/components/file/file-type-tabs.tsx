// src/components/file/FileTypeTabs.tsx
import { FileType } from "@/types/file";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface FileTypeTabsProps {
  value: FileType | "ALL";
  onChange: (value: FileType | "ALL") => void;
}

export function FileTypeTabs({ value, onChange }: FileTypeTabsProps) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(v) => {
        if (!v) return;
        onChange(v as FileType | "ALL");
      }}
      className="bg-card rounded-md border px-1 py-1 text-xs"
    >
      <ToggleGroupItem value="ALL" className="px-3">
        All
      </ToggleGroupItem>
      <ToggleGroupItem value="NORMAL" className="px-3">
        NORMAL
      </ToggleGroupItem>
      <ToggleGroupItem value="INSTALL" className="px-3">
        INSTALL
      </ToggleGroupItem>
      <ToggleGroupItem value="UNINSTALL" className="px-3">
        UNINSTALL
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
