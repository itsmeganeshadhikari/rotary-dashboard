"use client"

import { useMemo, useRef, useState, useCallback } from "react"
import { useDashboardStore, type Member as StoreMember } from "@/lib/store"
import { uploadToCloudinary } from "@/lib/upload-image"
import { createMember } from "@/lib/api"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Search, Plus, Mail, Phone, Edit, Trash2, ArrowLeft, Upload, X, Check } from "lucide-react"
import { Notify } from "./Notify"

// Media item held in the local UI library
export interface MediaItem {
  id: string // Cloudinary public_id recommended
  url: string
  title: string
  type: "image" | "video" | "file"
}

// Form-only draft type — intentionally *not* the store Member
type NewMemberDraft = {
  name: string
  email: string
  phone: string
  classification: string
  role: StoreMember["role"]
  status: StoreMember["status"]
  address?: string
  notes?: string
}

export function MembersView() {
  const { members, addMember, media, addMedia, clearImageSelection } = useDashboardStore()
  const [currentView, setCurrentView] = useState<"list" | "add">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [showImageSelector, setShowImageSelector] = useState(false)
  const [selectedMemberPhoto, setSelectedMemberPhoto] = useState<string | null>(null)
  const [selectedMemberPhotoUrl, setSelectedMemberPhotoUrl] = useState<string | null>(null)

  const [newMember, setNewMember] = useState<NewMemberDraft>({
    name: "",
    email: "",
    phone: "",
    classification: "",
    role: "member",
    status: "active",
    address: "",
    notes: "",
  })

  // ---------- Upload controls ----------
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadingPct, setUploadingPct] = useState<number>(0)
  const chooseFile = useCallback(() => fileInputRef.current?.click(), [])

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setIsUploading(true)
      const up = await uploadToCloudinary(file, {
        folder: "rc-members",
        onProgress: setUploadingPct,
      })
      setSelectedMemberPhoto(up.public_id)
      setSelectedMemberPhotoUrl(up.secure_url)

      // show immediately in media dialog
      addMedia?.({ id: up.public_id, url: up.secure_url, title: file.name, type: "image" })
    } catch (err: any) {
      console.error(err)
      return <Notify />
    } finally {
      setIsUploading(false)
      setUploadingPct(0)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }, [addMedia])

  // ---------- Helpers ----------
  const filteredMembers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return members.filter((member) => {
      const matchesSearch = !term
        ? true
        : [member.name, member.email, member.classification]
            .filter(Boolean)
            .some((v) => v.toLowerCase().includes(term))
      const matchesStatus = statusFilter === "all" || member.status === (statusFilter as StoreMember["status"])
      const matchesRole = roleFilter === "all" || member.role === (roleFilter as StoreMember["role"])
      return matchesSearch && matchesStatus && matchesRole
    })
  }, [members, searchTerm, statusFilter, roleFilter])

  const getStatusBadge = (status: StoreMember["status"]) => {
    const variants = { active: "default", inactive: "secondary", honorary: "outline" } as const
    return <Badge variant={variants[status]}>{status}</Badge>
  }

  const getRoleBadge = (role: StoreMember["role"]) => {
       const variants = { president: "default", secretary: "secondary", treasurer: "secondary", board: "outline", member: "outline" } as const
    return <Badge variant={variants[role]}>{role}</Badge>
  }

  const handleSelectImage = (imageId: string) => {
    setSelectedMemberPhoto(imageId)
    const img = media.find((m: MediaItem) => m.id === imageId)
    if (img) setSelectedMemberPhotoUrl(img.url)
    clearImageSelection?.()
    setShowImageSelector(false)
  }

  const selectedImage = useMemo(() => {
    if (!selectedMemberPhoto) return null
    return media.find((m: MediaItem) => m.id === selectedMemberPhoto) || null
  }, [media, selectedMemberPhoto])

  const ensureEmail = (email: string) => /\S+@\S+\.\S+/.test(email)

  // ---------- Submit ----------
  const handleAddMember = useCallback(async () => {
    if (!newMember.name.trim()) return alert("Name is required")
    if (!newMember.email.trim() || !ensureEmail(newMember.email)) return alert("Valid email is required")
    if (isUploading) return alert("Please wait for the image upload to finish.")

    // Build the entity required by the store
    const localMember: StoreMember = {
      name: newMember.name.trim(),
      email: newMember.email.trim(),
      phone: newMember.phone.trim(),
      classification: newMember.classification.trim(),
      role: newMember.role,
      status: newMember.status,
      // If your store requires these:
      joinDate: new Date().toISOString(),
      attendance: 0,
      // Optional store fields:
      photoPublicId: (selectedMemberPhoto ?? undefined) as any,
      photoUrl: (selectedMemberPhotoUrl ?? undefined) as any,
    } as unknown as StoreMember

    try {
      // Send only what your API expects
      await createMember({
        name: localMember.name,
        email: localMember.email,
        phone: localMember.phone,
        classification: localMember.classification,
        role: localMember.role,
        status: localMember.status,
        photoPublicId: selectedMemberPhoto ?? undefined,
        photoUrl: selectedMemberPhotoUrl ?? undefined,
        address: newMember.address || undefined,
        notes: newMember.notes || undefined
      })

      // Optimistic update
      addMember(localMember)

      // Reset
      setNewMember({
        name: "",
        email: "",
        phone: "",
        classification: "",
        role: "member",
        status: "active",
        address: "",
        notes: "",
      })
      setSelectedMemberPhoto(null)
      setSelectedMemberPhotoUrl(null)
      setCurrentView("list")
    } catch (e: any) {
      console.error(e)
      alert(e?.message ?? "Failed to create member")
    }
  }, [addMember, ensureEmail, isUploading, newMember, selectedMemberPhoto, selectedMemberPhotoUrl])

  const handleSaveDraft = () => {
    const draft = { ...newMember, photoPublicId: selectedMemberPhoto, photoUrl: selectedMemberPhotoUrl }
    localStorage.setItem("member_draft", JSON.stringify(draft))
    alert("Draft saved locally")
  }

  // ---------- Views ----------
  if (currentView === "add") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")} aria-label="Back to list">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Add Member</h1>
              <p className="text-muted-foreground mt-2">Add a new member to your Rotary club.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setCurrentView("list")}>Discard</Button>
            <Button variant="outline" onClick={handleSaveDraft}>Save Draft</Button>
            <Button onClick={handleAddMember} disabled={isUploading}>
              {isUploading ? "Uploading image..." : "Add Member"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Member details */}
            <Card>
              <CardHeader>
                <CardTitle>Member Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    placeholder="Enter member name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newMember.email}
                      onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                      placeholder="member@email.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={newMember.phone}
                      onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="classification">Classification</Label>
                  <Input
                    id="classification"
                    value={newMember.classification}
                    onChange={(e) => setNewMember({ ...newMember, classification: e.target.value })}
                    placeholder="e.g., Attorney, Doctor, Engineer"
                  />
                </div>

                <div>
                  <Label htmlFor="address">Address (Optional)</Label>
                  <Textarea
                    id="address"
                    value={newMember.address}
                    onChange={(e) => setNewMember({ ...newMember, address: e.target.value })}
                    placeholder="Enter member address"
                    rows={3}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Set an address for the member for better contact management.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Member photo */}
            <Card>
              <CardHeader>
                <CardTitle>Member Photo</CardTitle>
              </CardHeader>
              <CardContent>
                {(selectedImage?.url || selectedMemberPhotoUrl) ? (
                  <div className="space-y-4">
                    <div className="relative">
                      <img
                        src={selectedImage?.url ?? selectedMemberPhotoUrl ?? "/placeholder.svg"}
                        alt="Selected member photo"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => { setSelectedMemberPhoto(null); setSelectedMemberPhotoUrl(null) }}
                        aria-label="Remove photo"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">{selectedImage?.title ?? "Uploaded photo"}</p>

                      <div className="flex items-center gap-2">
                        <Dialog open={showImageSelector} onOpenChange={setShowImageSelector}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">Choose from library</Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Select Member Photo</DialogTitle>
                            </DialogHeader>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                              {media
                                .filter((m: MediaItem) => m.type === "image")
                                .map((image) => (
                                  <button
                                    key={image.id}
                                    type="button"
                                    className="relative group cursor-pointer"
                                    onClick={() => handleSelectImage(image.id)}
                                    aria-label={`Use ${image.title}`}
                                  >
                                    <img
                                      src={image.url || "/placeholder.svg"}
                                      alt={image.title}
                                      className="w-full h-32 object-cover rounded-lg hover:opacity-75 transition-opacity"
                                    />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                      <Check className="h-6 w-6 text-white" />
                                    </div>
                                    <p className="text-xs text-center mt-1 truncate">{image.title}</p>
                                  </button>
                                ))}
                            </div>
                            {media.filter((m: MediaItem) => m.type === "image").length === 0 && (
                              <div className="text-center py-8">
                                <p className="text-muted-foreground">
                                  No images available. Upload some images first.
                                </p>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>

                        <Button variant="secondary" size="sm" onClick={chooseFile} disabled={isUploading}>
                          {isUploading ? `Uploading ${uploadingPct}%` : "Upload new"}
                        </Button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={handleFileChange}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground mb-2">Select a member photo</p>
                    <p className="text-xs text-muted-foreground mb-4">Choose from your media library or upload new</p>

                    <div className="flex items-center justify-center gap-2">
                      <Dialog open={showImageSelector} onOpenChange={setShowImageSelector}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">Choose from library</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Select Member Photo</DialogTitle>
                          </DialogHeader>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                            {media
                              .filter((m: MediaItem) => m.type === "image")
                              .map((image) => (
                                <button
                                  key={image.id}
                                  type="button"
                                  className="relative group cursor-pointer"
                                  onClick={() => handleSelectImage(image.id)}
                                  aria-label={`Use ${image.title}`}
                                >
                                  <img
                                    src={image.url || "/placeholder.svg"}
                                    alt={image.title}
                                    className="w-full h-32 object-cover rounded-lg hover:opacity-75 transition-opacity"
                                  />
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                    <Check className="h-6 w-6 text-white" />
                                  </div>
                                  <p className="text-xs text-center mt-1 truncate">{image.title}</p>
                                </button>
                              ))}
                          </div>
                          {media.filter((m: MediaItem) => m.type === "image").length === 0 && (
                            <div className="text-center py-8">
                              <p className="text-muted-foreground">No images available.</p>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      <Button variant="secondary" size="sm" onClick={chooseFile} disabled={isUploading}>
                        {isUploading ? `Uploading ${uploadingPct}%` : "Upload new"}
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={newMember.notes}
                  onChange={(e) => setNewMember({ ...newMember, notes: e.target.value })}
                  placeholder="Add any additional notes about this member..."
                  rows={4}
                />
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Member Role</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={newMember.role}
                    onValueChange={(value: StoreMember["role"]) => setNewMember({ ...newMember, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="board">Board Member</SelectItem>
                      <SelectItem value="treasurer">Treasurer</SelectItem>
                      <SelectItem value="secretary">Secretary</SelectItem>
                      <SelectItem value="president">President</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground mt-1">Set the member role in the club.</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="status">Member Status</Label>
                  <Select
                    value={newMember.status}
                    onValueChange={(value: StoreMember["status"]) => setNewMember({ ...newMember, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="honorary">Honorary</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground mt-1">Set the member status.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // ---------- List view ----------
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">List Members</h1>
          <p className="text-muted-foreground mt-2">Manage your Rotary club members and their information.</p>
        </div>
        <Button className="flex items-center gap-2" onClick={() => setCurrentView("add")}>
          <Plus className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      {/* Stats (keep minimal; wire real metrics later) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-foreground">{members.length}</div>
            <p className="text-sm text-muted-foreground">Total Members</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-primary">
              {members.filter((m) => m.status === "active").length}
            </div>
            <p className="text-sm text-muted-foreground">Active Members</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-secondary">
              {members.filter((m) => m.role !== "member").length}
            </div>
            <p className="text-sm text-muted-foreground">Board Members</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Avg Attendance</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters + table */}
      <Card>
        <CardHeader>
          <CardTitle>Member Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="honorary">Honorary</SelectItem>
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="president">President</SelectItem>
                <SelectItem value="secretary">Secretary</SelectItem>
                <SelectItem value="treasurer">Treasurer</SelectItem>
                <SelectItem value="board">Board</SelectItem>
                <SelectItem value="member">Member</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Classification</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member,i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.photoUrl ?? "/placeholder.svg"}
                          alt={member.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <span>{member.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3" />
                          {member.email}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {member.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{member.classification}</TableCell>
                    <TableCell>{getRoleBadge(member.role)}</TableCell>
                    <TableCell>{getStatusBadge(member.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" aria-label={`Edit ${member.name}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" aria-label={`Delete ${member.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredMembers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No members found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
