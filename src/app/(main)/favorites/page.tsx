'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { databases, EVENTS_DATABASE_ID, FAVORITES_COLLECTION_ID, PUBLIC_EVENTS_COLLECTION_ID } from '@/lib/appwrite';
import { Models } from 'appwrite';

type Event = Models.Document & {
  title: string;
  description: string;
  date: string;
  location: string;
  imageUrl?: string;
};

type Favorite = Models.Document & {
  eventId: string;
  userId: string;
  event?: Event;
};

export default function FavoritesPage() {
  const { user } = useAuth();
  
  // Fetch user's favorite events
  const { data: favorites = [], isLoading, error, refetch } = useQuery<Favorite[]>({
    queryKey: ['favorites', user?.$id],
    queryFn: async () => {
      if (!user) return [];
      
      const response = await databases.listDocuments(
        EVENTS_DATABASE_ID,
        FAVORITES_COLLECTION_ID,
        [
          Query.equal('userId', user.$id)
        ]
      );
      
      // Fetch event details for each favorite
      const favoritesWithEvents = await Promise.all(
        response.documents.map(async (fav: any) => {
          try {
            const event = await databases.getDocument(
              EVENTS_DATABASE_ID,
              PUBLIC_EVENTS_COLLECTION_ID,
              fav.eventId
            );
            return { ...fav, event };
          } catch (err) {
            console.error('Error fetching event:', err);
            return { ...fav, event: null };
          }
        })
      );
      
      return favoritesWithEvents as unknown as Favorite[];
    },
    enabled: !!user,
  });

  const handleRemoveFavorite = async (favoriteId: string) => {
    try {
      await databases.deleteDocument(
        EVENTS_DATABASE_ID,
        FAVORITES_COLLECTION_ID,
        favoriteId
      );
      refetch();
    } catch (error) {
      console.error('Error removing from favorites:', error);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">Sign in required</h3>
        <p className="mt-1 text-sm text-gray-500">Please sign in to view your favorite events.</p>
        <div className="mt-6">
          <a
            href="/login"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-red-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">
              Error loading your favorites. Please try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">My Favorites</h1>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No favorites yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Save your favorite events to see them here.
          </p>
          <div className="mt-6">
            <a
              href="/explore"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Browse Events
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites
            .filter(fav => fav.event) // Only show favorites with valid events
            .map((favorite) => (
              <div
                key={favorite.$id}
                className="bg-white overflow-hidden shadow rounded-lg divide-y divide-gray-200 hover:shadow-lg transition-shadow duration-300"
              >
                {favorite.event?.imageUrl && (
                  <div className="h-48 bg-gray-200">
                    <img
                      src={favorite.event.imageUrl}
                      alt={favorite.event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium text-gray-900 truncate">
                      {favorite.event?.title}
                    </h2>
                    <button
                      onClick={() => handleRemoveFavorite(favorite.$id)}
                      className="text-red-500 hover:text-red-700"
                      title="Remove from favorites"
                    >
                      <svg
                        className="h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-gray-500 line-clamp-3">
                    {favorite.event?.description}
                  </p>
                  <div className="mt-4 flex items-center text-sm text-gray-500">
                    <svg
                      className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {favorite.event?.date ? new Date(favorite.event.date).toLocaleDateString() : 'Date not specified'}
                  </div>
                  <div className="mt-2 flex items-center text-sm text-gray-500">
                    <svg
                      className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {favorite.event?.location || 'Location not specified'}
                  </div>
                </div>
                <div className="px-4 py-4 sm:px-6 bg-gray-50 text-right">
                  <a
                    href={`/events/${favorite.eventId}`}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    View Details
                  </a>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
