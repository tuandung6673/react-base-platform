/** Body of PostCategory. An empty `id` creates a new record. */
export interface SaveCategoryRequest {
  id: string;
  code: string;
  name: string;
  img: string;
  order: number;
  status: number;
  is_show_home: number;
}

/** Body of PostCategoryDetail. An empty `id` creates a new record. */
export interface SaveCategoryDetailRequest {
  id: string;
  category_id: string;
  name: string;
  size: string;
}
