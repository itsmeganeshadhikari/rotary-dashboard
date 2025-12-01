"use client"

import { useState } from "react"
import { useDashboardStore, type Media } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Search,
  Plus,
  Upload,
  FileText,
  ImageIcon,
  Video,
  Music,
  ArrowLeft,
  Download,
  Eye,
  Trash2,
  CheckSquare,
  Square,
} from "lucide-react"

export function MediaView() {
  const {
    media,
    addMedia,
    selectedImages,
    isSelectionMode,
    toggleImageSelection,
    selectAllImages,
    clearImageSelection,
    setSelectionMode,
    deleteSelectedImages,
  } = useDashboardStore()

  const [currentView, setCurrentView] = useState<"list" | "add">("list")
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "image" as Media["type"],
    category: "general" as Media["category"],
    fileName: "",
    fileSize: 0,
    uploadedBy: "",
    tags: "",
    status: "active" as Media["status"],
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSaveDraft = () => {
    console.log("Saving draft:", formData)
  }

  const handleAddMedia = () => {
    const newMedia: Media = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      type: formData.type,
      category: formData.category,
      fileUrl: `/placeholder.svg?height=200&width=300&query=${formData.title}`,
      fileName: formData.fileName,
      fileSize: formData.fileSize,
      uploadDate: new Date().toISOString(),
      uploadedBy: formData.uploadedBy,
      tags: formData.tags.split(",").map((tag) => tag.trim()),
      status: formData.status,
    }
    addMedia(newMedia)
    setCurrentView("list")
    // Reset form
    setFormData({
      title: "",
      description: "",
      type: "image",
      category: "general",
      fileName: "",
      fileSize: 0,
      uploadedBy: "",
      tags: "",
      status: "active",
    })
  }

  const handleDiscard = () => {
    setCurrentView("list")
    setFormData({
      title: "",
      description: "",
      type: "image",
      category: "general",
      fileName: "",
      fileSize: 0,
      uploadedBy: "",
      tags: "",
      status: "active",
    })
  }

  const handleToggleSelectionMode = () => {
    if (isSelectionMode) {
      clearImageSelection()
    } else {
      setSelectionMode(true)
    }
  }

  const handleSelectAll = () => {
    const allImageIds = filteredMedia.map((item) => item.id)
    if (selectedImages.length === allImageIds.length) {
      clearImageSelection()
    } else {
      selectAllImages(allImageIds)
    }
  }

  const handleDeleteSelected = () => {
    if (selectedImages.length > 0) {
      deleteSelectedImages()
    }
  }

  if (currentView === "add") {
    return (
      <div className="space-y-6">
        {/* Header with action buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-3xl font-bold text-foreground">Add Media</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleDiscard}>
              Discard
            </Button>
            <Button variant="outline" onClick={handleSaveDraft}>
              Save Draft
            </Button>
            <Button onClick={handleAddMedia}>Add Media</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Media Details */}
            <Card>
              <CardHeader>
                <CardTitle>Media Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="Enter media title"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fileName">File Name</Label>
                    <Input
                      id="fileName"
                      value={formData.fileName}
                      onChange={(e) => handleInputChange("fileName", e.target.value)}
                      placeholder="example.jpg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="uploadedBy">Uploaded By</Label>
                    <Input
                      id="uploadedBy"
                      value={formData.uploadedBy}
                      onChange={(e) => handleInputChange("uploadedBy", e.target.value)}
                      placeholder="Member name"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Set a description for the media for better visibility."
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    value={formData.tags}
                    onChange={(e) => handleInputChange("tags", e.target.value)}
                    placeholder="meeting, community, 2024 (comma separated)"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Add tags separated by commas for better organization.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* File Upload */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Upload Files</CardTitle>
                  <Button variant="link" size="sm">
                    Add media from URL
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">Drop your files here</p>
                  <p className="text-xs text-muted-foreground">Images, Videos, Documents, Audio (max. 50MB)</p>
                  <Button variant="outline" size="sm" className="mt-4 bg-transparent">
                    Select files
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Media Type */}
            <Card>
              <CardHeader>
                <CardTitle>Media Type</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={formData.type} onValueChange={(value) => handleInputChange("type", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">Select the type of media file.</p>
              </CardContent>
            </Card>

            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">Set the media status.</p>
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Category</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="events">Events</SelectItem>
                    <SelectItem value="members">Members</SelectItem>
                    <SelectItem value="projects">Projects</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">Organize media by category.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  const filteredMedia = media.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = typeFilter === "all" || item.type === typeFilter
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter

    return matchesSearch && matchesType && matchesCategory
  })

  const getTypeIcon = (type: Media["type"]) => {
    const icons = {
      image: ImageIcon,
      video: Video,
      document: FileText,
      audio: Music,
    }
    const Icon = icons[type]
    return <Icon className="h-4 w-4" />
  }

  const getTypeBadge = (type: Media["type"]) => {
    const variants = {
      image: "default",
      video: "secondary",
      document: "outline",
      audio: "destructive",
    } as const

    return <Badge variant={variants[type]}>{type}</Badge>
  }

  const getCategoryBadge = (category: Media["category"]) => {
    const variants = {
      general: "outline",
      events: "default",
      members: "secondary",
      projects: "destructive",
    } as const

    return <Badge variant={variants[category]}>{category}</Badge>
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">List Media</h1>
          <p className="text-muted-foreground mt-2">Manage your club's photos, videos, documents, and audio files.</p>
        </div>
        <div className="flex items-center gap-2">
          {isSelectionMode && (
            <>
              <Button variant="outline" onClick={handleSelectAll}>
                {selectedImages.length === filteredMedia.length ? (
                  <>
                    <CheckSquare className="h-4 w-4 mr-2" />
                    Deselect All
                  </>
                ) : (
                  <>
                    <Square className="h-4 w-4 mr-2" />
                    Select All
                  </>
                )}
              </Button>
              {selectedImages.length > 0 && (
                <Button variant="destructive" onClick={handleDeleteSelected}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete ({selectedImages.length})
                </Button>
              )}
            </>
          )}
          <Button variant="outline" onClick={handleToggleSelectionMode}>
            {isSelectionMode ? "Cancel" : "Select"}
          </Button>
          <Button className="flex items-center gap-2" onClick={() => setCurrentView("add")}>
            <Plus className="h-4 w-4" />
            Add Media
          </Button>
        </div>
      </div>

      {isSelectionMode && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <p className="text-sm text-primary">
            Selection mode active. {selectedImages.length} item{selectedImages.length !== 1 ? "s" : ""} selected.
          </p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-foreground">{media.length}</div>
            <p className="text-sm text-muted-foreground">Total Files</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-primary">{media.filter((m) => m.type === "image").length}</div>
            <p className="text-sm text-muted-foreground">Images</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-secondary">{media.filter((m) => m.type === "video").length}</div>
            <p className="text-sm text-muted-foreground">Videos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-accent">{media.filter((m) => m.type === "document").length}</div>
            <p className="text-sm text-muted-foreground">Documents</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Media */}
      <Card>
        <CardHeader>
          <CardTitle>Media Library</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search media..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="document">Documents</SelectItem>
                <SelectItem value="audio">Audio</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="events">Events</SelectItem>
                <SelectItem value="members">Members</SelectItem>
                <SelectItem value="projects">Projects</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Media Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedia.map((item) => (
              <Card
                key={item.id}
                className={`hover:shadow-md transition-shadow relative ${
                  selectedImages.includes(item.id) ? "ring-2 ring-primary" : ""
                }`}
              >
                {isSelectionMode && (
                  <div className="absolute top-2 left-2 z-10">
                    <Checkbox
                      checked={selectedImages.includes(item.id)}
                      onCheckedChange={() => toggleImageSelection(item.id)}
                      className="bg-white shadow-sm"
                    />
                  </div>
                )}

                <CardHeader className="pb-3">
                  <div
                    className="aspect-video bg-muted rounded-lg mb-3 flex items-center justify-center cursor-pointer"
                    onClick={() => isSelectionMode && toggleImageSelection(item.id)}
                  >
                    <img
                      src={item.fileUrl || "/placeholder.svg"}
                      alt={item.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2">{item.title}</CardTitle>
                    <div className="flex items-center gap-1">{getTypeIcon(item.type)}</div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{item.fileName}</span>
                    <span>•</span>
                    <span>{formatFileSize(item.fileSize)}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>By {item.uploadedBy}</span>
                    <span>•</span>
                    <span>{new Date(item.uploadDate).toLocaleDateString()}</span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {item.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {item.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{item.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      {getTypeBadge(item.type)}
                      {getCategoryBadge(item.category)}
                    </div>
                    {!isSelectionMode && (
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredMedia.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No media found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
