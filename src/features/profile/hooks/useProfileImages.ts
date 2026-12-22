/**
 * 프로필 사진 훅 (올리기·목록·사진 보기)
 *
 * 올리기 오류는 공통 처리기가 서버 문구로 보여 준다 (개수·형식·크기 오류).
 *
 * @example
 * const upload = useUploadProfileImages();
 * await upload.mutateAsync(files);
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { profileImageApi } from '../api/profileImageApi';

export const profileImageKeys = {
  mine: ['profile-images', 'me'] as const,
  file: (url: string | undefined) => ['profile-images', 'file', url] as const,
};

export function useUploadProfileImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (files: readonly File[]) => profileImageApi.replace(files),
    // 서버가 바뀐 목록을 돌려주므로 그대로 캐시에 넣는다
    onSuccess: (images) => queryClient.setQueryData(profileImageKeys.mine, images),
  });
}

/** 내 사진 목록 (`GET /members/me/profile-images`) */
export function useMyProfileImages() {
  return useQuery({ queryKey: profileImageKeys.mine, queryFn: profileImageApi.list });
}

/**
 * 토큰이 필요한 사진을 받아 `<img>` 에 넣는다.
 *
 * 받은 파일로 임시 주소(`URL.createObjectURL`)를 만들어 `imgRef` 의 `src` 에 넣고,
 * 화면을 떠나면 주소를 해제한다. 사진 주소는 바뀌지 않으므로 한 번 받으면 다시 받지 않는다.
 *
 * @example
 * const { imgRef, isReady } = useProfileImage(image.url);
 * <img ref={imgRef} alt="" hidden={!isReady} />
 */
export function useProfileImage(url: string | undefined) {
  const imgRef = useRef<HTMLImageElement>(null);
  const query = useQuery({
    queryKey: profileImageKeys.file(url),
    queryFn: () => profileImageApi.view(url!),
    enabled: !!url,
    staleTime: Infinity,
  });

  useEffect(() => {
    const img = imgRef.current;
    if (!query.data || !img) return;
    const objectUrl = URL.createObjectURL(query.data);
    img.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [query.data]);

  return { imgRef, isReady: !!query.data, isError: query.isError };
}
