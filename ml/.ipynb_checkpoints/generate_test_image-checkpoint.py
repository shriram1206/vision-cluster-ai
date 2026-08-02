import cv2
import numpy as np

# Create a white background 500x500 image
img = np.ones((500, 500, 3), dtype=np.uint8) * 255

# Synthetic 'Apples' (Greenish)
cv2.circle(img, (100, 100), 20, (50, 200, 50), -1)
cv2.circle(img, (130, 80), 25, (40, 220, 40), -1)
cv2.circle(img, (80, 130), 22, (60, 190, 60), -1)

# Synthetic 'Oranges' (Orange-ish)
cv2.circle(img, (350, 100), 20, (50, 150, 255), -1)
cv2.circle(img, (380, 120), 20, (40, 160, 255), -1)

# Synthetic 'Pineapples' (Reddish/Brownish)
cv2.rectangle(img, (200, 350), (230, 420), (50, 50, 200), -1)
cv2.rectangle(img, (250, 360), (280, 410), (40, 60, 210), -1)
cv2.rectangle(img, (150, 380), (190, 430), (60, 40, 200), -1)

cv2.imwrite('d:/machine learing project/ml/sample_images/synthetic_fruits.png', img)
print("Synthetic image created.")
