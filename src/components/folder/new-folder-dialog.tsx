// src/components/folder/NewFolderDialog.tsx
import { useState } from "react";
import { useCreateFolderMutation } from "@/hooks/mutations/use-folder-mutation";
import { FolderScope } from "@/types/folder";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";
// shadcn v1라면 AlertDialog가 아니라 Dialog 사용
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface NewFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentId: number | null;
}

export function NewFolderDialog({
  open,
  onOpenChange,
  parentId,
}: NewFolderDialogProps) {
  const [name, setName] = useState("");
  const [scope, setScope] = useState<FolderScope>("PRIVATE");
  const createFolder = useCreateFolderMutation();

  const reset = () => {
    setName("");
  };

  const handleCreate = async () => {
    if (!name.trim()) return;

    await createFolder.mutateAsync({
      name: name.trim(),
      parentId,
      scope,
    });

    reset();
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open) reset();
        onOpenChange(open);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 폴더 생성</DialogTitle>
        </DialogHeader>

        <div className="mt-2 flex flex-col gap-4">
          <div className="space-y-2">
            <Label>폴더 이름</Label>
            <Input
              placeholder="예: 프로젝트 A"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>공유 범위</Label>
            <Select
              value={scope}
              onValueChange={(v) => setScope(v as FolderScope)}
            >
              <SelectTrigger>
                <SelectValue placeholder="공유 범위를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PRIVATE">PRIVATE (나만 보기)</SelectItem>
                <SelectItem value="SHARED">SHARED (전체 공개)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              reset();
              onOpenChange(false);
            }}
          >
            취소
          </Button>
          <Button
            onClick={handleCreate}
            disabled={createFolder.isPending || !name.trim()}
          >
            {createFolder.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            생성
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
