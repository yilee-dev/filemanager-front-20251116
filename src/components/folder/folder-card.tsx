// src/components/folder/FolderCard.tsx
import { FolderDto } from "@/types/folder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Folder, FolderOpen, Trash2 } from "lucide-react";
import { Button } from "../ui/button";

interface FolderCardProps {
  folder: FolderDto;
  selected?: boolean;
  onClick?: () => void;
  onDelete?: (folderId: number) => void; // ⭐ 추가
}

export function FolderCard({
  folder,
  selected,
  onClick,
  onDelete,
}: FolderCardProps) {
  const isShared = folder.scope === "SHARED";

  return (
    <Card
      onClick={onClick}
      className={cn(
        "hover:border-primary/70 hover:bg-primary/5 cursor-pointer transition-colors",
        selected && "border-primary bg-primary/10",
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="line-clamp-1 text-sm font-semibold">
            {folder.name}
          </CardTitle>

          <div className="flex items-center gap-1">
            {onDelete && (
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive h-6 w-6"
                onClick={(e) => {
                  e.stopPropagation(); // 폴더 진입 방지
                  onDelete(folder.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}

            {selected ? (
              <FolderOpen className="text-primary h-4 w-4" />
            ) : (
              <Folder className="text-muted-foreground h-4 w-4" />
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="text-muted-foreground flex items-center justify-between text-xs">
        <div className="flex flex-col gap-1">
          <span>{folder.directFolderCount} Folders</span>
          <span>{folder.directFileCount} Files</span>
        </div>
        <Badge
          variant={isShared ? "outline" : "secondary"}
          className="text-[10px]"
        >
          {isShared ? "SHARED" : "PRIVATE"}
        </Badge>
      </CardContent>
    </Card>
  );
}
