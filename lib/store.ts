import { create } from "zustand";
import { devtools } from "zustand/middleware";

export interface Member {
  name: string;
  email: string;
  phone: string;
  status: "active" | "inactive" | "honorary";
  role: "member" | "board" | "president" | "secretary" | "treasurer";
  classification: string;
  photoUrl?: string | null;
  photoPublicId?: string | null;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: "meeting" | "service" | "social" | "fundraiser";
  attendees: number;
  status: "upcoming" | "completed" | "cancelled";
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: "planning" | "active" | "completed" | "on-hold";
  startDate: string;
  endDate?: string;
  budget: number;
  spent: number;
  volunteers: number;
  category: "community-service" | "fundraising" | "youth" | "international";
}

export interface Media {
  id: string;
  title: string;
  description: string;
  type: "image" | "video" | "document" | "audio";
  category: "events" | "members" | "projects" | "general";
  fileUrl: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  uploadedBy: string;
  tags: string[];
  status: "active" | "archived";
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
  avatar?: string;
  joinDate: string;
  lastLogin?: string;
  status: "active" | "inactive";
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Omit<User, "id" | "lastLogin">) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

// lib/store.ts

export type MediaItem = {
  id: string;
  type: "image" | "video";
  title: string;
  url: string;
  bytes?: number;
  width?: number;
  height?: number;
  provider?: "cloudinary";
};

// Accepts objects with or without id (we'll fill it)
export type AddMediaInput = Omit<MediaItem, "id"> & { id?: string };

interface DashboardState {
  members: Member[];
  events: Event[];
  projects: Project[];
  selectedView:
    | "overview"
    | "members"
    | "events"
    | "projects"
    | "media"
    | "reports"
    | "settings";
  selectedImages: string[];
  isSelectionMode: boolean;
  setSelectedView: (view: DashboardState["selectedView"]) => void;
  addMember: (member: Omit<Member, "id">) => void;
  updateMember: (id: string, member: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  addEvent: (event: Omit<Event, "id">) => void;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  addProject: (project: Omit<Project, "id">) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  updateMedia: (id: string, media: Partial<Media>) => void;
  deleteMedia: (id: string) => void;
  toggleImageSelection: (imageId: string) => void;
  selectAllImages: (imageIds: string[]) => void;
  clearImageSelection: () => void;
  setSelectionMode: (enabled: boolean) => void;
  deleteSelectedImages: () => void;
  media: MediaItem[];
  addMedia: (m: AddMediaInput) => void;
  // .
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: async (email: string, password: string) => {
        set({ isLoading: true });

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Mock authentication - in real app, this would be an API call
        const mockUsers = [
          {
            id: "1",
            name: "Admin User",
            email: "admin@rotary.com",
            role: "admin" as const,
            joinDate: "2020-01-01",
            status: "active" as const,
          },
          {
            id: "2",
            name: "John Smith",
            email: "john@rotary.com",
            role: "member" as const,
            joinDate: "2021-01-01",
            status: "active" as const,
          },
        ];

        const user = mockUsers.find((u) => u.email === email);
        if (user && password === "password") {
          set({
            user: { ...user, lastLogin: new Date().toISOString() },
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        }

        set({ isLoading: false });
        return false;
      },
      register: async (userData) => {
        set({ isLoading: true });

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const newUser: User = {
          ...userData,
          id: Date.now().toString(),
          lastLogin: new Date().toISOString(),
        };

        set({
          user: newUser,
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      },
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },
      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...userData },
          });
        }
      },
    }),
    { name: "rotary-auth" }
  )
);

export const useDashboardStore = create<DashboardState>()(
  devtools(
    (set) => ({
      selectedView: "overview",
      selectedImages: [],
      isSelectionMode: false,
      members: [
        {
          id: "1",
          name: "John Smith",
          email: "john.smith@email.com",
          phone: "(555) 123-4567",
          joinDate: "2020-01-15",
          status: "active",
          role: "president",
          classification: "Business Owner",
          attendance: 95,
        },
        {
          id: "2",
          name: "Sarah Johnson",
          email: "sarah.johnson@email.com",
          phone: "(555) 234-5678",
          joinDate: "2019-03-22",
          status: "active",
          role: "secretary",
          classification: "Healthcare",
          attendance: 88,
        },
        {
          id: "3",
          name: "Mike Davis",
          email: "mike.davis@email.com",
          phone: "(555) 345-6789",
          joinDate: "2021-06-10",
          status: "active",
          role: "member",
          classification: "Education",
          attendance: 92,
        },
      ],
      events: [
        {
          id: "1",
          title: "Weekly Club Meeting",
          date: "2024-01-15",
          time: "12:00 PM",
          location: "Community Center",
          type: "meeting",
          attendees: 25,
          status: "upcoming",
        },
        {
          id: "2",
          title: "Food Drive Volunteer Day",
          date: "2024-01-20",
          time: "9:00 AM",
          location: "Local Food Bank",
          type: "service",
          attendees: 15,
          status: "upcoming",
        },
        {
          id: "3",
          title: "Annual Fundraising Gala",
          date: "2024-02-14",
          time: "6:00 PM",
          location: "Grand Hotel",
          type: "fundraiser",
          attendees: 150,
          status: "upcoming",
        },
      ],
      projects: [
        {
          id: "1",
          title: "Community Garden Initiative",
          description:
            "Creating a community garden to provide fresh produce for local families",
          status: "active",
          startDate: "2023-09-01",
          budget: 5000,
          spent: 3200,
          volunteers: 12,
          category: "community-service",
        },
        {
          id: "2",
          title: "Youth Scholarship Program",
          description: "Providing scholarships for local high school students",
          status: "planning",
          startDate: "2024-03-01",
          budget: 10000,
          spent: 0,
          volunteers: 8,
          category: "youth",
        },
        {
          id: "3",
          title: "Clean Water Project - Guatemala",
          description: "Installing water filtration systems in rural Guatemala",
          status: "completed",
          startDate: "2023-01-15",
          endDate: "2023-12-20",
          budget: 25000,
          spent: 24500,
          volunteers: 20,
          category: "international",
        },
      ],
      media: [
        {
          id: "1",
          title: "Club Meeting January 2024",
          description: "Photos from our weekly club meeting",
          type: "image",
          category: "events",
          fileUrl: "/rotary-club-meeting-photos.jpg",
          fileName: "meeting-jan-2024.jpg",
          fileSize: 2048000,
          uploadDate: "2024-01-15",
          uploadedBy: "John Smith",
          tags: ["meeting", "january", "2024"],
          status: "active",
        },
        {
          id: "2",
          title: "Community Garden Project Video",
          description: "Time-lapse video of our community garden construction",
          type: "video",
          category: "projects",
          fileUrl: "/community-garden-construction-video.jpg",
          fileName: "garden-timelapse.mp4",
          fileSize: 15728640,
          uploadDate: "2024-01-10",
          uploadedBy: "Sarah Johnson",
          tags: ["community", "garden", "project", "construction"],
          status: "active",
        },
        {
          id: "3",
          title: "Annual Report 2023",
          description: "Complete annual report with financial statements",
          type: "document",
          category: "general",
          fileUrl: "/annual-report-document.jpg",
          fileName: "annual-report-2023.pdf",
          fileSize: 5242880,
          uploadDate: "2024-01-05",
          uploadedBy: "Mike Davis",
          tags: ["annual", "report", "2023", "financial"],
          status: "active",
        },
      ],
      setSelectedView: (view) => set({ selectedView: view }),
      addMember: (member) =>
        set((state) => ({
          members: [...state.members, { ...member, id: Date.now().toString() }],
        })),
      updateMember: (id, member) =>
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, ...member } : m
          ),
        })),
      deleteMember: (id) =>
        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
        })),
      addEvent: (event) =>
        set((state) => ({
          events: [...state.events, { ...event, id: Date.now().toString() }],
        })),
      updateEvent: (id, event) =>
        set((state) => ({
          events: state.events.map((e) =>
            e.id === id ? { ...e, ...event } : e
          ),
        })),
      deleteEvent: (id) =>
        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        })),
      addProject: (project) =>
        set((state) => ({
          projects: [
            ...state.projects,
            { ...project, id: Date.now().toString() },
          ],
        })),
      updateProject: (id, project) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...project } : p
          ),
        })),
      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
        })),
      addMedia: (media) =>
        set((state) => ({
          media: [...state.media, { ...media, id: Date.now().toString() }],
        })),
      updateMedia: (id, media) =>
        set((state) => ({
          media: state.media.map((m) => (m.id === id ? { ...m, ...media } : m)),
        })),
      deleteMedia: (id) =>
        set((state) => ({
          media: state.media.filter((m) => m.id !== id),
        })),
      toggleImageSelection: (imageId) =>
        set((state) => ({
          selectedImages: state.selectedImages.includes(imageId)
            ? state.selectedImages.filter((id) => id !== imageId)
            : [...state.selectedImages, imageId],
        })),
      selectAllImages: (imageIds) =>
        set(() => ({
          selectedImages: imageIds,
        })),
      clearImageSelection: () =>
        set(() => ({
          selectedImages: [],
          isSelectionMode: false,
        })),
      setSelectionMode: (enabled) =>
        set(() => ({
          isSelectionMode: enabled,
          selectedImages: enabled ? [] : [],
        })),
      deleteSelectedImages: () =>
        set((state) => ({
          media: state.media.filter(
            (m) => !state.selectedImages.includes(m.id)
          ),
          selectedImages: [],
          isSelectionMode: false,
        })),
    }),
    { name: "rotary-dashboard" }
  )
);
