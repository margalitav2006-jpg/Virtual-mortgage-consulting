import numpy as np
import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
#הגדרת צומת בעץ 
class XGBNode:
    def __init__(self, feature_idx=None, threshold=None, left=None, right=None, value=None, gain=None):
        self.feature_idx = feature_idx # האינדקס של הנתון שבגללו העץ מתפצל
        self.threshold = threshold #ערך הסף
        self.left = left
        self.right = right
        self.value = value #רק שהוא בעלה הוא שומר את הערך הסופי שהוא חזה
        self.gain = gain # רווח הפיצול 
#הגדרת עץ 
class XGBTree:
    #הבנאי(קנס)
    def __init__(self, lambda_=1):
        self.lambda_ = lambda_
    #ציון דמיון
    def similarity_score(self, g, h):
        numerator = sum(g) ** 2
        denominator = sum(h) + self.lambda_
        return numerator / denominator
    #פונקציה המחשבת את הערך הסופי (כאשר אנו בעלה)
    def calculate_leaf_value(self, g, h):
        sum_g = sum(g)
        denominator = sum(h) + self.lambda_
        return -sum_g / denominator
    #פונקציה המחשבת את הרווח 
    def calculate_gain(self, left_similarity, right_similarity, root_similarity):
        gain = left_similarity + right_similarity - root_similarity
        return gain
    #בודקת מהו הפיצול המשתלם ומחזירה אותו
    def _best_split(self, X, g, h):
        best_gain = -1
        split_idx = None
        split_thresh = None
        
        n_samples, n_features = X.shape
        for feature_idx in range(n_features):
            X_column = X[:, feature_idx]
            thresholds = np.unique(X_column)
            for threshold in thresholds:
                left_mask = X_column <= threshold
                right_mask = X_column > threshold
                if np.sum(left_mask) == 0 or np.sum(right_mask) == 0:
                    continue
                g_left, h_left = g[left_mask], h[left_mask]
                g_right, h_right = g[right_mask], h[right_mask]
                root_sim = self.similarity_score(g, h)
                left_sim = self.similarity_score(g_left, h_left)
                right_sim = self.similarity_score(g_right, h_right)
                gain = self.calculate_gain(left_sim, right_sim, root_sim)
                if gain > best_gain:
                    best_gain = gain
                    split_idx = feature_idx
                    split_thresh = threshold
        return split_idx, split_thresh, best_gain
    #פונקציה רקורסיבית הבונה את עץ ההחלטה כולו עד שמגיעה לתנאי עצירה
    def _build_tree(self, X, g, h, depth=0, max_depth=3):
        n_samples = X.shape[0]
        if depth >= max_depth or n_samples < 2:
            leaf_value = self.calculate_leaf_value(g, h)
            return XGBNode(value=leaf_value)
            
        feature_idx, threshold, gain = self._best_split(X, g, h)
        if gain <= 0 or feature_idx is None:
            leaf_value = self.calculate_leaf_value(g, h)
            return XGBNode(value=leaf_value)
            
        X_column = X[:, feature_idx]
        left_mask = X_column <= threshold
        right_mask = X_column > threshold
        left_child = self._build_tree(X[left_mask], g[left_mask], h[left_mask], depth + 1, max_depth)
        right_child = self._build_tree(X[right_mask], g[right_mask], h[right_mask], depth + 1, max_depth)
        return XGBNode(feature_idx=feature_idx, threshold=threshold, left=left_child, right=right_child, gain=gain)
    #אחראית להריץ אימון
    def fit(self, X, g, h, max_depth=3):
        self.root = self._build_tree(X, g, h, depth=0, max_depth=max_depth)
    #הרצת לקוח אחד בעצים עם  הנתונים שלו ומחזירה את החיזוי 
    def _predict_row(self, node, row):
        if node.value is not None:
            return node.value
        if row[node.feature_idx] <= node.threshold:
            return self._predict_row(node.left, row)
        else:
            return self._predict_row(node.right, row)
    #שומר את החיזויים של כל הלקוחות
    def predict(self, X):
        return np.array([self._predict_row(self.root, row) for row in X])

class XGBoostRegressor:
    def __init__(self, n_estimators=10, max_depth=3, learning_rate=0.1, lambda_=1):
        self.n_estimators = n_estimators
        self.max_depth = max_depth
        self.learning_rate = learning_rate
        self.lambda_ = lambda_
        self.trees = []
        self.base_pred = None

    def fit(self, X, y):
        self.base_pred = np.mean(y)
        current_predictions = np.full(len(y), self.base_pred)
        
        for i in range(self.n_estimators):
            g = current_predictions - y
            h = np.ones(len(y))
            tree = XGBTree(lambda_=self.lambda_)
       
            tree.fit(X, g, h, max_depth=self.max_depth)
            update_step = tree.predict(X)
            current_predictions += self.learning_rate * update_step
            self.trees.append(tree)
            
            print(f"🌲 עץ {i+1}/{self.n_estimators} סיים להתאמן.")

    def predict(self, X):
        predictions = np.full(X.shape[0], self.base_pred)
        for tree in self.trees:
            update_step = tree.predict(X)
            predictions += self.learning_rate * update_step
        return predictions


if __name__ == "__main__":
    df = pd.read_csv('mortgage_dataset.csv') 
    X = df.iloc[:, :-1].values 
    y = df.iloc[:, -1].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = XGBoostRegressor(n_estimators=100, max_depth=4)
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    with open('my_custom_model.pkl', 'wb') as f:
        pickle.dump(model, f)