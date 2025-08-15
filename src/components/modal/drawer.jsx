import { Rating } from "@mui/material";
import CloseButton from "../Buttons/closeButton";

export default function CommentsDrawer({ drawerOpen, setDrawerOpen, comments, loading }) {
    return (
        <div className={`fixed top-0 right-0 h-full w-80 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}>
            {/* Close Button */}
            <div className="flex items-center justify-between p-4 border-b mt-16">
                <h2 className="text-lg font-semibold">User Comments</h2>
                <CloseButton close={() => setDrawerOpen(false)} />
            </div>

            {/* Comments List */}
            <div className="p-4 overflow-y-auto h-[calc(100%-64px)]">
                {loading ? (
                    <div className="text-gray-500">Loading comments...</div>
                ) : comments.length > 0 ? (
                    comments.map((comment) => (
                        <div key={comment.rating_id} className="border-b py-2 border-gray-400">
                            <div className="flex items-center justify-between text-sm font-medium">
                                <span>{comment.student.name}</span>
                                <span className="flex items-center gap-1">
                                    <span className="text-md">({comment.score})</span>
                                    <Rating value={comment.score} readOnly />
                                </span>
                            </div>
                            <div className="text-sm text-gray-700">{comment.comment}</div>
                            <div className="text-[12px] text-gray-400">{comment.created_at}</div>
                        </div>
                    ))
                ) : (
                    <div className="text-red-600">No comments yet.</div>
                )}
            </div>
        </div>
    );
}
