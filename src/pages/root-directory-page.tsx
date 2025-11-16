// src/pages/RootDirectoryPage.tsx
import { useEffect, useMemo, useState } from "react";
import {
  useRootFolderQuery,
  useFolderChildrenInfinite,
} from "@/hooks/queries/use-folder-data";
import { FileType } from "@/types/file";
import { FolderDto } from "@/types/folder";
import { FolderCard } from "@/components/folder/folder-card";
import { NewFolderDialog } from "@/components/folder/new-folder-dialog";
import { FileUploadDialog } from "@/components/file/file-upload-dialog";
import { FileTypeTabs } from "@/components/file/file-type-tabs";
import { FileTable } from "@/components/file/file-table";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus } from "lucide-react";

export default function RootDirectoryPage() {
  const { data: root, isLoading: rootLoading } = useRootFolderQuery();
  const [selectedFolder, setSelectedFolder] = useState<FolderDto | null>(null);
  const [fileType, setFileType] = useState<FileType | "ALL">("ALL");
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const {
    data: pages,
    isLoading: childrenLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFolderChildrenInfinite(root?.id ?? 0, 20);

  const folders: FolderDto[] = useMemo(
    () => pages?.pages.flatMap((p) => p.items) ?? [],
    [pages],
  );

  // root 및 첫 번째 폴더 자동 선택
  useEffect(() => {
    if (!selectedFolder && folders.length > 0) {
      setSelectedFolder(folders[0]);
    }
  }, [folders, selectedFolder]);

  const handleSelectFolder = (folder: FolderDto) => {
    setSelectedFolder(folder);
  };

  const handleOpenUploadDialog = () => {
    if (!selectedFolder) return;
    setUploadDialogOpen(true);
  };

  if (rootLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      {/* 상단: 루트 디렉터리 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">루트 디렉터리</h1>
          <p className="text-muted-foreground text-sm">
            최상위 PRIVATE / SHARED 폴더 목록입니다.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setFolderDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />새 폴더
          </Button>
          {selectedFolder && (
            <Button size="sm" onClick={handleOpenUploadDialog}>
              파일 업로드
            </Button>
          )}
        </div>
      </div>

      {/* 폴더 카드 영역 */}
      <ScrollArea className="bg-card h-56 rounded-md border px-3 py-3">
        {childrenLoading && folders.length === 0 ? (
          <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
            루트 폴더 목록을 불러오는 중...
          </div>
        ) : folders.length === 0 ? (
          <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
            아직 생성된 폴더가 없습니다. 오른쪽 상단 &quot;새 폴더&quot;
            버튼으로 추가해보세요.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {folders.map((folder) => (
              <FolderCard
                key={folder.id}
                folder={folder}
                selected={selectedFolder?.id === folder.id}
                onClick={() => handleSelectFolder(folder)}
              />
            ))}
          </div>
        )}

        {hasNextPage && (
          <div className="mt-3 flex justify-center">
            <Button
              size="sm"
              variant="ghost"
              disabled={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              {isFetchingNextPage && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              더 불러오기
            </Button>
          </div>
        )}
      </ScrollArea>

      <Separator />

      {/* 하단: 파일 영역 */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Files</h2>
            <p className="text-muted-foreground text-xs">
              상단 폴더 카드에서 디렉터리를 선택하고, 파일 타입을 선택해 파일
              목록을 확인하세요.
            </p>
          </div>

          <FileTypeTabs value={fileType} onChange={setFileType} />
        </div>

        <div className="bg-card rounded-md border">
          {selectedFolder ? (
            <Tabs value="list">
              <TabsList className="bg-muted/40 rounded-none border-b">
                <TabsTrigger value="list">파일 목록</TabsTrigger>
              </TabsList>
              <TabsContent value="list" className="p-2">
                <FileTable folderId={selectedFolder.id} fileType={fileType} />
              </TabsContent>
            </Tabs>
          ) : (
            <div className="text-muted-foreground flex h-40 items-center justify-center text-sm">
              상단 요약 카드에서 폴더를 선택해주세요.
            </div>
          )}
        </div>
      </div>

      {/* 폴더 생성 다이얼로그 */}
      {root && (
        <NewFolderDialog
          open={folderDialogOpen}
          onOpenChange={setFolderDialogOpen}
          parentId={root.id} // 루트 기준으로만 생성하는 경우
        />
      )}

      {/* 파일 업로드 다이얼로그 */}
      {selectedFolder && (
        <FileUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          folderId={selectedFolder.id}
        />
      )}
    </div>
  );
}
