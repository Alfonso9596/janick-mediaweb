type MediaType = 'MOVIE' | 'SERIES' | 'GAME' | 'MUSIC' | 'RECIPE' | 'SOFTWARE'

type User = {
  id: number
  username: string
  roles?: string[]
  enabled: boolean
  profilePicturePath: string
}

type UserInput = {
  username?: string
  password?: string
  roles?: string[]
  isEnabled?: boolean
}

type Role = {
  id: number
  name: string
}

type RoleInput = {
  name: string
}

type FileItem = {
  key?: string
  name: string
  size: number | string
  fileType:
    'FOLDER' | 'VIDEO' | 'ZIP' | 'TEXT' | 'AUDIO ' | 'PDF' | 'IMAGE' | 'EXE' | 'UNKNOWN' | string
  url?: string
  children?: FileItem[]
}

type Movie = {
  id: number
  name: string
  year: number
  posterFilepath?: string
  description?: string
  length?: number
  genres?: string[]
  ratingAmount: number
  ratingValue: number
  user?: User
}

type Series = {
  id: number
  name: string
  yearStart: number
  yearEnd?: number
  posterFilepath?: string
  description?: string
  episodeLength?: number
  genres?: string[]
  ratingAmount: number
  ratingValue: number
  user?: User
}

type Game = {
  id: number
  name: string
  year: number
  posterFilepath?: string
  description?: string
  genres?: string[]
  platforms?: string[]
  ratingAmount: number
  ratingValue: number
  user?: User
}

type Music = {
  id: number
  name: string
  artist: string
  year: number
  posterFilepath?: string
  description?: string
  genres?: string[]
  ratingAmount: number
  ratingValue: number
  user?: User
}

type Recipe = {
  id: number
  name: string
  posterFilepath?: string
  description?: string
  mealTypes?: string[]
  vegetarian: boolean
  vegan: boolean
  glutenfree: boolean
  lactosefree: boolean
  ratingAmount: number
  ratingValue: number
  user?: User
}

type Software = {
  id: number
  name: string
  year: number
  posterFilepath?: string
  description?: string
  genres?: string[]
  platforms?: string[]
  ratingAmount: number
  ratingValue: number
  user?: User
}

type Comment = {
  id: number
  content: string
  mediaId: number
  mediaType: MediaType
  parentComment: Comment | null
  replies: Comment[]
  replyAmount: number
  likes: number
  likedByUser: boolean
  createdAt: string
  lastUpdated: string
  user: User
}

type RecentComment = {
  id: number
  mediaType: MediaType
  mediaId: number
  mediaName: string
  content: string
  username: string
  profilePicturePath: string
  createdAt: string
}

type MovieInput = {
  name: string
  year: number
  description?: string
  length?: number
  genres?: string[]
}

type SeriesInput = {
  name: string
  yearStart: number
  yearEnd?: number
  description?: string
  episodeLength?: number
  genres?: string[]
}

type GameInput = {
  name: string
  year: number
  description?: string
  genres?: string[]
  platforms?: string[]
}

type MusicInput = {
  name: string
  year: number
  description?: string
  genres?: string[]
}

type RecipeInput = {
  name: string
  description?: string
  mealTypes?: string[]
  vegetarian: boolean
  vegan: boolean
  glutenfree: boolean
  lactosefree: boolean
}

type SoftwareInput = {
  name: string
  year: number
  description?: string
  genres?: string[]
}

type CommentInput = {
  content: string
  mediaId: string
  mediaType: MediaType
  parentCommentId?: string | null
}

type MovieResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Movie[]
}

type SeriesResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Series[]
}

type GameResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Game[]
}

type MusicResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Music[]
}

type RecipeResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Recipe[]
}

type SoftwareResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Software[]
}

type SearchResponse = {
  movieResponse: MovieResponse
  seriesResponse: SeriesResponse
  gameResponse: GameResponse
  musicResponse: MusicResponse
  recipeResponse: RecipeResponse
  softwareResponse: SoftwareResponse
}

type CommentResponse = {
  page: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
  label: string
  content: Comment[]
}

type Genre = {
  id: number
  name: string
}

type Platform = {
  id: number
  name: string
}

type MealType = {
  id: number
  name: string
}

type GenreInput = {
  name: string
}

type PlatformInput = {
  name: string
}

type MealTypeInput = {
  name: string
}

type DashboardItem = {
  id: number
  name: string
  posterFilepath?: string
  ratingValue?: number
  category: string
  path: string
  icon: string
  createdAt: string
  user: User
}

type Category = {
  label: string
  path: string
  icon: string
  count: number
  color: string
}

export {
  MediaType,
  User,
  UserInput,
  Role,
  RoleInput,
  FileItem,
  Movie,
  Series,
  Game,
  Music,
  Recipe,
  Software,
  Comment,
  RecentComment,
  MovieInput,
  SeriesInput,
  GameInput,
  MusicInput,
  RecipeInput,
  SoftwareInput,
  CommentInput,
  MovieResponse,
  SeriesResponse,
  GameResponse,
  MusicResponse,
  RecipeResponse,
  SoftwareResponse,
  SearchResponse,
  CommentResponse,
  Genre,
  Platform,
  MealType,
  GenreInput,
  PlatformInput,
  MealTypeInput,
  DashboardItem,
  Category,
}
