export type UploadResponse = {
  document_id: string;
  status: string;
  num_chunks: number;
  deduplicated: boolean;
  chat?: BackendChatSession;
};

export type QuerySource = {
  id: string;
  document_id: string;
  text: string;
  chunk_index: number;
  rank: number | null;
};

export type QueryResponse = {
  query: string;
  answer: string;
  sources: QuerySource[];
  chat_id?: string | null;
};

export type UiError = {
  scope: "upload" | "query";
  message: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  sources?: QuerySource[];
};

export type ChatSession = {
  id: string;
  title: string;
  documentId: string;
  status: string;
  numChunks: number;
  deduplicated: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
};

export type BackendChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_on: string;
  sources?: QuerySource[];
};

export type BackendChatSession = {
  id: string;
  document_id: string;
  title: string;
  status: string;
  num_chunks: number;
  deduplicated: boolean;
  created_on: string;
  updated_at: string;
  messages: BackendChatMessage[];
};
