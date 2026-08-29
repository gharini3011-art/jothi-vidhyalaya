import React, { useState, useRef } from 'react';
import { Camera, Video, Plus, Trash2, X, Upload, Link as LinkIcon, Play, ExternalLink, Sparkles, Filter } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { GalleryImage } from '../../types';

// Helper function to extract and convert Google Drive, YouTube, or direct video URLs to embeddable player URLs
export function getEmbeddableVideoUrl(rawUrl: string): { embedUrl: string; isGoogleDrive: boolean; isYouTube: boolean } {
  if (!rawUrl) return { embedUrl: '', isGoogleDrive: false, isYouTube: false };
  const url = rawUrl.trim();

  // 1. Google Drive Links
  // formats:
  // - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
  // - https://drive.google.com/open?id=FILE_ID
  // - https://drive.google.com/file/d/FILE_ID/preview
  const driveFileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    const fileId = driveFileMatch[1];
    return {
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      isGoogleDrive: true,
      isYouTube: false
    };
  }

  // 2. YouTube Links
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]+)/);
  if (ytMatch && ytMatch[1]) {
    return {
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      isGoogleDrive: false,
      isYouTube: true
    };
  }

  // 3. Direct video file or generic url
  return {
    embedUrl: url,
    isGoogleDrive: false,
    isYouTube: false
  };
}

export const GallerySection: React.FC = () => {
  const { galleryImages = [], userRole, addGalleryImage, deleteGalleryImage } = useSchool();
  const isAuthorized = userRole === 'teacher' || userRole === 'owner';
  
  const [activeFilter, setActiveFilter] = useState<'all' | 'image' | 'video'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<GalleryImage | null>(null);

  // Form state
  const [newMedia, setNewMedia] = useState<{
    title: string;
    description: string;
    url: string;
    mediaType: 'image' | 'video';
  }>({
    title: '',
    description: '',
    url: '',
    mediaType: 'image'
  });

  const [uploadMode, setUploadMode] = useState<'url' | 'file'>('file');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (newMedia.mediaType === 'video') {
      // Local video file to Object URL or Base64 (recommend using Drive link for large videos)
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewMedia((prev) => ({ ...prev, url: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 900;
        const MAX_HEIGHT = 900;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Compress to 65% quality JPEG
        const dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        setNewMedia((prev) => ({ ...prev, url: dataUrl }));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedia.url || !newMedia.title) return;
    
    // Check if URL is Drive video or YouTube video
    const isDriveOrYtVideo = newMedia.url.includes('drive.google.com') || 
                             newMedia.url.includes('youtube.com') || 
                             newMedia.url.includes('youtu.be') ||
                             newMedia.url.endsWith('.mp4') ||
                             newMedia.url.endsWith('.webm');

    const effectiveType = newMedia.mediaType === 'video' || isDriveOrYtVideo ? 'video' : 'image';

    addGalleryImage({
      url: newMedia.url.trim(),
      title: newMedia.title.trim(),
      description: newMedia.description.trim(),
      mediaType: effectiveType
    });
    
    setNewMedia({ title: '', description: '', url: '', mediaType: 'image' });
    setShowAddForm(false);
  };

  // Filter items
  const filteredGallery = (galleryImages || []).filter((item) => {
    if (!item || !item.url) return false;
    const isVideo = item.mediaType === 'video' || 
      item.url.includes('drive.google.com') || 
      item.url.includes('youtube.com') || 
      item.url.includes('youtu.be') ||
      item.url.endsWith('.mp4');

    if (activeFilter === 'image') return !isVideo;
    if (activeFilter === 'video') return isVideo;
    return true;
  });

  const photoCount = (galleryImages || []).filter(i => i && i.url && i.mediaType !== 'video' && !i.url.includes('drive.google.com') && !i.url.includes('youtube.com')).length;
  const videoCount = galleryImages.length - photoCount;

  return (
    <section id="photo-gallery-section" className="py-16 md:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center mb-10 relative">
          <div className="inline-flex items-center gap-2 p-3 rounded-full bg-amber-500/10 text-amber-600 mb-4 shadow-xs border border-amber-500/20">
            <Camera className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-wider">Visual Memories & Activities</span>
            <Video className="w-5 h-5 ml-1 text-blue-900" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-blue-950 tracking-tight">
            Photo & Video Gallery
          </h2>
          <p className="mt-4 text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
            Take a visual and video tour of our campus, annual day fests, sports events, science exhibitions, and smart classrooms at Jothi Vidhyalaya.
          </p>


          
          {/* Action Bar: Filters & Admin Add Button */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 shadow-xs">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-blue-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-900'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                All Media ({galleryImages.length})
              </button>
              <button
                onClick={() => setActiveFilter('image')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeFilter === 'image'
                    ? 'bg-blue-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-900'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                Photos ({photoCount})
              </button>
              <button
                onClick={() => setActiveFilter('video')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeFilter === 'video'
                    ? 'bg-blue-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-900'
                }`}
              >
                <Video className="w-3.5 h-3.5 text-amber-400" />
                Drive & School Videos ({videoCount})
              </button>
            </div>

            {isAuthorized && !showAddForm && (
              <button 
                onClick={() => setShowAddForm(true)}
                className="bg-amber-500 hover:bg-amber-600 text-blue-950 font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Media / Add Drive Video</span>
              </button>
            )}
          </div>
        </div>

        {/* Add Media Form (Photo or Drive Video) */}
        {showAddForm && isAuthorized && (
          <div className="max-w-2xl mx-auto mb-14 bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-xl relative animate-fadeIn">
            <button 
              onClick={() => setShowAddForm(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 cursor-pointer"
              title="Close form"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-lg font-bold text-blue-950 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-500" />
              Add Photo or Drive Video to Gallery
            </h3>

            {/* Media Type Selector */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={() => {
                  setNewMedia((prev) => ({ ...prev, mediaType: 'image' }));
                  setUploadMode('file');
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  newMedia.mediaType === 'image'
                    ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Camera className="w-4 h-4" /> Photo / Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewMedia((prev) => ({ ...prev, mediaType: 'video' }));
                  setUploadMode('file');
                }}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  newMedia.mediaType === 'video'
                    ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Video className="w-4 h-4 text-amber-400" /> Video File Upload
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="space-y-4">
              
              {newMedia.mediaType === 'image' ? (
                <div>
                  <div className="flex gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => setUploadMode('file')}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${uploadMode === 'file' ? 'bg-blue-100 text-blue-950 font-bold border border-blue-200' : 'bg-white text-slate-600 border border-slate-200'}`}
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadMode('url')}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${uploadMode === 'url' ? 'bg-blue-100 text-blue-950 font-bold border border-blue-200' : 'bg-white text-slate-600 border border-slate-200'}`}
                    >
                      <LinkIcon className="w-3.5 h-3.5" /> Image Web Link
                    </button>
                  </div>

                  {uploadMode === 'url' ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                        Image URL
                      </label>
                      <input 
                        type="url" 
                        required
                        value={newMedia.url}
                        onChange={(e) => setNewMedia({...newMedia, url: e.target.value})}
                        placeholder="https://example.com/school-event.jpg"
                        className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-900 outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                        Select Photo
                      </label>
                      <input 
                        type="file" 
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="w-full border border-slate-300 rounded-lg p-2 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-900 hover:file:bg-blue-100 cursor-pointer"
                      />
                      {newMedia.url && uploadMode === 'file' && (
                        <div className="mt-2 text-xs text-emerald-600 font-semibold flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5" /> Photo selected and ready to save
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 bg-blue-50/70 p-4 rounded-xl border border-blue-100">
                  <div>
                    <label className="block text-xs font-bold text-blue-950 uppercase tracking-wide mb-1 flex items-center justify-between">
                      <span>Select Video File (.mp4, .webm, .mov)</span>
                      <span className="text-[11px] text-blue-700 font-normal lowercase">device video upload</span>
                    </label>
                    <input 
                      type="file" 
                      accept="video/*"
                      required={!newMedia.url}
                      onChange={handleFileUpload}
                      className="w-full border border-blue-200 rounded-lg p-2.5 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-blue-100 file:text-blue-950 hover:file:bg-blue-200 cursor-pointer bg-white"
                    />
                    {newMedia.url && newMedia.mediaType === 'video' && (
                      <div className="mt-2 text-xs text-emerald-700 font-semibold flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" /> Video file uploaded successfully and ready to save
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-blue-800/90 leading-relaxed bg-white/80 p-2.5 rounded-lg border border-blue-100">
                    💡 <strong>Tip:</strong> Upload video recordings of school events, sports meets, or science exhibitions directly from your computer or phone.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                    Title *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={newMedia.title}
                    onChange={(e) => setNewMedia({...newMedia, title: e.target.value})}
                    placeholder="e.g. Annual Day Cultural Dance 2026"
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                    Description (Optional)
                  </label>
                  <input 
                    type="text" 
                    value={newMedia.description}
                    onChange={(e) => setNewMedia({...newMedia, description: e.target.value})}
                    placeholder="Brief caption or event details"
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-blue-900 outline-none"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={!newMedia.url || !newMedia.title}
                className="w-full bg-blue-900 hover:bg-blue-950 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                <span>Save to {newMedia.mediaType === 'video' ? 'Video Gallery' : 'Photo Gallery'}</span>
              </button>
            </form>
          </div>
        )}

        {/* Media Grid */}
        {filteredGallery.length === 0 ? (
          <div className="text-center text-slate-500 py-16 bg-slate-50 rounded-2xl border border-slate-200">
            <Camera className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">No items found in this section.</p>
            <p className="text-xs text-slate-500 mt-1">Teachers and administrators can add new photos and Drive videos above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredGallery.map((item) => {
              const isVideo = item.mediaType === 'video' || 
                item.url.includes('drive.google.com') || 
                item.url.includes('youtube.com') || 
                item.url.includes('youtu.be') ||
                item.url.endsWith('.mp4');

              const videoInfo = isVideo ? getEmbeddableVideoUrl(item.url) : null;

              return (
                <div 
                  key={item.id}
                  onClick={() => setSelectedMedia(item)}
                  className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl border border-slate-200 bg-slate-900 aspect-[4/3] cursor-pointer transition-all duration-300 transform hover:-translate-y-1"
                >
                  {isVideo ? (
                    <div className="w-full h-full relative bg-slate-950 flex items-center justify-center overflow-hidden">
                      {/* Video Thumbnail Background */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 opacity-90" />
                      
                      <div className="relative z-10 flex flex-col items-center gap-2 p-4 text-center">
                        <div className="w-14 h-14 rounded-full bg-amber-500/90 text-blue-950 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-amber-400 transition-all">
                          <Play className="w-7 h-7 fill-current ml-0.5" />
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-900/80 text-white text-[11px] font-bold tracking-wide border border-blue-700/50">
                          <Video className="w-3 h-3 text-amber-400" />
                          {videoInfo?.isGoogleDrive ? 'Drive Video' : 'Video Footage'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <img 
                      src={item.url} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />
                  
                  {/* Media Content Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <div className="flex items-center gap-2 mb-1">
                      {isVideo ? (
                        <span className="p-1 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Video className="w-3 h-3" /> Video
                        </span>
                      ) : (
                        <span className="p-1 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <Camera className="w-3 h-3" /> Photo
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-base font-bold text-white leading-snug line-clamp-1">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-blue-200/90 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Admin Delete Action */}
                  {isAuthorized && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGalleryImage(item.id);
                      }}
                      className="absolute top-3 right-3 bg-red-600/90 hover:bg-red-600 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Video / Fullscreen Photo Lightbox Modal */}
        {selectedMedia && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-xs animate-fadeIn"
            onClick={() => setSelectedMedia(null)}
          >
            <div 
              className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl relative flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="p-4 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-white">
                  {selectedMedia.mediaType === 'video' || selectedMedia.url.includes('drive.google.com') ? (
                    <Video className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Camera className="w-5 h-5 text-blue-400" />
                  )}
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-white">{selectedMedia.title}</h4>
                    {selectedMedia.description && (
                      <p className="text-xs text-slate-400">{selectedMedia.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(selectedMedia.mediaType === 'video' || selectedMedia.url.includes('drive.google.com')) && (
                    <a
                      href={selectedMedia.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
                      title="Open in Drive/external tab"
                    >
                      <span>Drive Link</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    onClick={() => setSelectedMedia(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="bg-black flex items-center justify-center min-h-[300px] max-h-[75vh]">
                {selectedMedia.mediaType === 'video' || selectedMedia.url.includes('drive.google.com') || selectedMedia.url.includes('youtube.com') ? (
                  <div className="w-full aspect-video">
                    {(() => {
                      const { embedUrl, isGoogleDrive } = getEmbeddableVideoUrl(selectedMedia.url);
                      
                      if (isGoogleDrive || embedUrl.includes('youtube.com')) {
                        return (
                          <iframe
                            src={embedUrl}
                            title={selectedMedia.title}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        );
                      }

                      return (
                        <video
                          src={selectedMedia.url}
                          controls
                          autoPlay
                          className="w-full h-full object-contain"
                        >
                          Your browser does not support HTML video playback.
                        </video>
                      );
                    })()}
                  </div>
                ) : (
                  <img
                    src={selectedMedia.url}
                    alt={selectedMedia.title}
                    className="max-w-full max-h-[75vh] object-contain mx-auto"
                  />
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
