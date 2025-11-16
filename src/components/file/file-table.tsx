// src/components/file/FileTable.tsx
import { useEffect, useMemo, useState } from "react";
import { useFilesInfinite } from "@/hooks/queries/use-file-data";
import {
  useBatchInstallScriptMutation,
  useDeleteFileMutation,
} from "@/hooks/mutations/use-file-mutation";
import { FileDto, FileType } from "@/types/file";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Download, RefreshCw, Trash2, FileCog } from "lucide-react";
import { format } from "date-fns";
import { downloadFileBinary, downloadInstallScript } from "@/apis/file";

interface FileTableProps {
  folderId: number;
  fileType: FileType | "ALL";
}

export function FileTable({ folderId, fileType }: FileTableProps) {
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useFilesInfinite({
    folderId,
    fileType: fileType === "ALL" ? undefined : fileType,
    size: 20,
  });

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const batchScriptMutation = useBatchInstallScriptMutation();

  const deleteFileMutation = useDeleteFileMutation(folderId);

  useEffect(() => {
    // 폴더나 파일 타입이 바뀌면 선택 초기화
    setSelectedIds([]);
  }, [folderId, fileType]);

  const files: FileDto[] = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data],
  );

  const toggleSelect = (fileId: number) => {
    setSelectedIds((prev) =>
      prev.includes(fileId)
        ? prev.filter((id) => id !== fileId)
        : [...prev, fileId],
    );
  };

  const toggleSelectAll = (checked: boolean) => {
    if (!checked) {
      setSelectedIds([]);
    } else {
      const currentIds = files
        .filter((f) => f.fileType === "INSTALL") // 배치 스크립트는 INSTALL만
        .map((f) => f.id);
      setSelectedIds(currentIds);
    }
  };

  const handleDownloadBatchScript = async () => {
    if (selectedIds.length === 0) return;

    const blob = await batchScriptMutation.mutateAsync({
      fileIds: selectedIds,
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "install_all.bat";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const renderEmpty = () => (
    <div className="text-muted-foreground flex h-32 items-center justify-center text-sm">
      상단 요약 카드에서 파일 타입을 선택하고, 이 폴더에 파일을 업로드해보세요.
    </div>
  );

  if (isLoading && files.length === 0) {
    return (
      <div className="text-muted-foreground flex h-32 items-center justify-center text-sm">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        파일 목록을 불러오는 중...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* 상단 액션 영역 */}
      <div className="flex items-center justify-between px-2">
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => refetch()}
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
          <span>{files.length} files</span>
        </div>

        {fileType === "INSTALL" && (
          <Button
            size="sm"
            variant="outline"
            disabled={selectedIds.length === 0 || batchScriptMutation.isPending}
            onClick={handleDownloadBatchScript}
          >
            {batchScriptMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            선택 INSTALL 스크립트 추출
          </Button>
        )}
      </div>

      {/* 테이블 */}
      {files.length === 0 ? (
        renderEmpty()
      ) : (
        <>
          <ScrollArea className="max-h-72">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">
                    {fileType === "INSTALL" && (
                      <Checkbox
                        checked={
                          selectedIds.length > 0 &&
                          selectedIds.length ===
                            files.filter((f) => f.fileType === "INSTALL").length
                        }
                        onCheckedChange={(checked) =>
                          toggleSelectAll(!!checked)
                        }
                      />
                    )}
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Size</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {files.map((file) => {
                  const isInstall = file.fileType === "INSTALL";
                  const isChecked = selectedIds.includes(file.id);

                  return (
                    <TableRow key={file.id}>
                      <TableCell>
                        {fileType === "INSTALL" && isInstall && (
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => toggleSelect(file.id)}
                          />
                        )}
                      </TableCell>
                      <TableCell className="max-w-[220px] truncate">
                        {file.originalFilename}
                      </TableCell>
                      <TableCell>{file.fileType}</TableCell>
                      <TableCell className="text-right text-xs">
                        {formatBytes(file.fileSize)}
                      </TableCell>
                      <TableCell className="text-xs">
                        {file.uploadedAt
                          ? format(
                              new Date(file.uploadedAt),
                              "yyyy-MM-dd HH:mm",
                            )
                          : "-"}
                      </TableCell>
                      <TableCell className="text-xs">{file.ownerId}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {/* 공통: 실제 파일 다운로드 */}
                          <Button
                            size="icon"
                            variant="ghost"
                            title="파일 다운로드"
                            onClick={() =>
                              downloadFileBinary(file.id, file.originalFilename)
                            }
                          >
                            <Download className="h-4 w-4" />
                          </Button>

                          {/* INSTALL / UNINSTALL: 단일 설치 스크립트 */}
                          {(file.fileType === "INSTALL" ||
                            file.fileType === "UNINSTALL") && (
                            <Button
                              size="icon"
                              variant="outline"
                              title="설치 스크립트 다운로드"
                              onClick={() => downloadInstallScript(file.id)}
                            >
                              <FileCog className="h-4 w-4" />
                            </Button>
                          )}

                          {/* 삭제 버튼 */}
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive"
                            title="파일 삭제"
                            disabled={deleteFileMutation.isPending}
                            onClick={() => deleteFileMutation.mutate(file.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ScrollArea>

          {hasNextPage && (
            <div className="mt-1 flex justify-center">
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
        </>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(1)} ${units[i]}`;
}
