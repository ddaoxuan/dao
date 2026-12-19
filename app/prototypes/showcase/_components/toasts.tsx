"use client";

import { Toast, ToastClose, ToastDescription, ToastRegion, ToastTitle } from "@ui-sdk/react/toast";

export function Toasts() {
	return (
		<ToastRegion className="toasts" aria-label="Notifications">
			{() => (
				<Toast className="toast">
					<div className="toast__text">
						<ToastTitle className="toast__title" />
						<ToastDescription className="toast__description" />
					</div>
					<ToastClose className="toast__close" aria-label="Dismiss">
						Close
					</ToastClose>
				</Toast>
			)}
		</ToastRegion>
	);
}
